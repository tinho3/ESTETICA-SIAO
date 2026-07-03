import { ServiceOrder, LoyaltyCampaign, LoyaltyCard, LoyaltyReward, ClientCashback, LoyaltyHistoryItem, Notification } from "../types";
import { DatabaseService } from "./storage";

export function processLoyaltyForOrder(
  order: ServiceOrder,
  previousStatus: string,
  newStatus: string,
  tenantId: string
) {
  const isCompleted = (status: string) => status === "completed" || status === "delivered";
  const wasCompleted = isCompleted(previousStatus);
  const isNowCompleted = isCompleted(newStatus);

  if (wasCompleted === isNowCompleted) {
    // No transition in/out of completion, nothing to do
    return;
  }

  DatabaseService.executeAction((db) => {
    // Lazy initialize missing loyalty arrays if they don't exist
    if (!db.loyaltyCampaigns) db.loyaltyCampaigns = [];
    if (!db.loyaltyCards) db.loyaltyCards = [];
    if (!db.loyaltyRewards) db.loyaltyRewards = [];
    if (!db.cashbackCampaigns) db.cashbackCampaigns = [];
    if (!db.clientCashbacks) db.clientCashbacks = [];
    if (!db.loyaltyHistory) db.loyaltyHistory = [];

    const client = db.clients.find(c => c.id === order.clientId);
    if (!client) return;

    if (isNowCompleted) {
      // 1. PROCESS EARNINGS (ORDER COMPLETED)
      // A. Process Loyalty Campaigns
      const activeCampaigns = db.loyaltyCampaigns.filter(c => c.tenantId === tenantId && c.status === "active");

      activeCampaigns.forEach(campaign => {
        let card = db.loyaltyCards.find(c => c.clientId === client.id && c.campaignId === campaign.id && c.status === "active");
        if (!card) {
          card = {
            id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            clientId: client.id,
            campaignId: campaign.id,
            stampsCount: 0,
            pointsAccumulated: 0,
            valueSpent: 0,
            visitsCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "active"
          };
          db.loyaltyCards.push(card);
        }

        // Update indicators
        card.updatedAt = new Date().toISOString();
        card.visitsCount += 1;
        card.valueSpent += order.total;

        // Points accumulation: 1 point for every R$ 10 spent
        const pointsEarned = Math.floor(order.total / 10);
        card.pointsAccumulated += pointsEarned;
        client.loyaltyPoints = (client.loyaltyPoints || 0) + pointsEarned;

        // Calculate specific item counts (washes, services, products)
        let washCount = 0;
        let serviceCount = 0;
        let productCount = 0;

        order.items.forEach(item => {
          if (item.type === "service") {
            serviceCount += item.quantity;
            const lowerName = item.name.toLowerCase();
            if (lowerName.includes("lavagem") || lowerName.includes("lava") || lowerName.includes("limpeza")) {
              washCount += item.quantity;
            }
          } else if (item.type === "product") {
            productCount += item.quantity;
          }
        });

        // Advance stamp/stampsCount based on campaign type
        let incrementAmount = 0;
        if (campaign.type === "wash") {
          incrementAmount = washCount;
          card.stampsCount += washCount;
        } else if (campaign.type === "service") {
          incrementAmount = serviceCount;
          card.stampsCount += serviceCount;
        } else if (campaign.type === "product") {
          incrementAmount = productCount;
          card.stampsCount += productCount;
        } else if (campaign.type === "visits") {
          incrementAmount = 1;
          card.stampsCount += 1;
        } else if (campaign.type === "points") {
          incrementAmount = pointsEarned;
          card.stampsCount = card.pointsAccumulated; // Sync
        } else if (campaign.type === "value_spent") {
          incrementAmount = order.total;
          card.stampsCount = Math.floor(card.valueSpent); // Sync
        }

        // Log history item
        if (incrementAmount > 0) {
          db.loyaltyHistory.unshift({
            id: `lh-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            clientId: client.id,
            type: campaign.type === "points" ? "points" : "stamp",
            description: `Acumulou ${incrementAmount} ${campaign.type === "points" ? "pontos" : "selos"} na campanha "${campaign.name}" via OS #${order.id.substring(3, 7)}`,
            amount: incrementAmount,
            date: new Date().toISOString(),
            orderId: order.id
          });
        }

        // Check if goal reached!
        const currentProgress = campaign.type === "points" ? card.pointsAccumulated :
                                campaign.type === "value_spent" ? card.valueSpent :
                                card.stampsCount;

        if (currentProgress >= campaign.targetQuantity) {
          // Goal reached! Complete current card
          card.status = "completed";
          card.updatedAt = new Date().toISOString();

          // Generate Reward Voucher
          const rewardCode = `VOUCH-${client.name.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
          const validityDays = campaign.rewardValidityDays || 60;
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + validityDays);

          const reward: LoyaltyReward = {
            id: `rew-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            clientId: client.id,
            campaignId: campaign.id,
            rewardName: campaign.rewardName,
            voucherCode: rewardCode,
            status: "available",
            createdAt: new Date().toISOString(),
            expiryDate: expiryDate.toISOString().split("T")[0]
          };
          db.loyaltyRewards.unshift(reward);

          // Add notification
          const notif: Notification = {
            id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            title: "🏆 Recompensa de Fidelidade Gerada!",
            message: `O cliente ${client.name} completou a campanha "${campaign.name}" e ganhou: ${campaign.rewardName}! Voucher: ${rewardCode}`,
            type: "success",
            read: false,
            createdAt: new Date().toISOString()
          };
          db.notifications.unshift(notif);

          // Log in loyalty history
          db.loyaltyHistory.unshift({
            id: `lh-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            clientId: client.id,
            type: "reward_earn",
            description: `Conquistou a recompensa: "${campaign.rewardName}" (Código: ${rewardCode})`,
            amount: 1,
            date: new Date().toISOString(),
            orderId: order.id
          });

          // Automatically create a new active card for the client to continue playing, carrying over leftover progress if applicable
          const leftover = currentProgress - campaign.targetQuantity;
          const newCard: LoyaltyCard = {
            id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tenantId,
            clientId: client.id,
            campaignId: campaign.id,
            stampsCount: campaign.type === "points" || campaign.type === "value_spent" ? 0 : Math.max(0, leftover),
            pointsAccumulated: campaign.type === "points" ? Math.max(0, leftover) : 0,
            valueSpent: campaign.type === "value_spent" ? Math.max(0, leftover) : 0,
            visitsCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "active"
          };
          db.loyaltyCards.push(newCard);
        }
      });

      // B. Process Cashback Campaigns
      const activeCashbackCampaigns = db.cashbackCampaigns.filter(cc => cc.tenantId === tenantId && cc.active);
      activeCashbackCampaigns.forEach(campaign => {
        if (order.total >= campaign.minPurchase) {
          let earnAmount = order.total * (campaign.cashbackPercentage / 100);
          if (campaign.maxCashback && earnAmount > campaign.maxCashback) {
            earnAmount = campaign.maxCashback;
          }

          earnAmount = Math.round(earnAmount * 100) / 100;

          if (earnAmount > 0) {
            let clientCb = db.clientCashbacks.find(cc => cc.clientId === client.id);
            if (!clientCb) {
              clientCb = {
                id: `cb-bal-${Date.now()}`,
                tenantId,
                clientId: client.id,
                balance: 0
              };
              db.clientCashbacks.push(clientCb);
            }

            clientCb.balance += earnAmount;

            // Log history
            db.loyaltyHistory.unshift({
              id: `lh-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              tenantId,
              clientId: client.id,
              type: "cashback_earn",
              description: `Recebeu R$ ${earnAmount.toFixed(2)} de cashback na OS #${order.id.substring(3, 7)}`,
              amount: earnAmount,
              date: new Date().toISOString(),
              orderId: order.id
            });

            // Notification
            db.notifications.unshift({
              id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              tenantId,
              title: "💰 Cashback Acumulado!",
              message: `O cliente ${client.name} recebeu R$ ${earnAmount.toFixed(2)} de cashback. Saldo atual: R$ ${clientCb.balance.toFixed(2)}`,
              type: "info",
              read: false,
              createdAt: new Date().toISOString()
            });
          }
        }
      });

    } else {
      // 2. REVERT EARNINGS (ORDER CANCELLED, DELETED OR TRANSITIONED BACK TO BUDGET/PENDING)
      // Find all history items linked to this order and undo them
      const relatedHistory = db.loyaltyHistory.filter(h => h.orderId === order.id);

      relatedHistory.forEach(historyItem => {
        // Find the card or cashback balance linked to this transaction and undo
        if (historyItem.type === "stamp" || historyItem.type === "points") {
          // Find any active card for this client and campaign
          const cards = db.loyaltyCards.filter(c => c.clientId === client.id && c.tenantId === tenantId);
          // Revert progress
          const activeCard = cards.find(c => c.status === "active") || cards[0];
          if (activeCard) {
            if (historyItem.type === "stamp") {
              activeCard.stampsCount = Math.max(0, activeCard.stampsCount - historyItem.amount);
            } else {
              activeCard.pointsAccumulated = Math.max(0, activeCard.pointsAccumulated - historyItem.amount);
              client.loyaltyPoints = Math.max(0, (client.loyaltyPoints || 0) - historyItem.amount);
            }
            activeCard.updatedAt = new Date().toISOString();
          }
        } else if (historyItem.type === "cashback_earn") {
          const clientCb = db.clientCashbacks.find(cc => cc.clientId === client.id);
          if (clientCb) {
            clientCb.balance = Math.max(0, clientCb.balance - historyItem.amount);
          }
        }
      });

      // Remove generated rewards linked to this order if any
      // In our code, rewards aren't explicitly linked with orderId unless redeemed. But we can look for rewards generated at around the same time if necessary,
      // or we can simply delete rewards that correspond to campaigns completed due to this order.
      // To be clean, let's remove any rewards created on the same day as the history cancellation for this client, or rewards containing campaign ids.
      // Let's filter out rewards created around this transaction:
      const rewardHistory = relatedHistory.filter(h => h.type === "reward_earn");
      rewardHistory.forEach(rh => {
        // Remove the reward that was generated
        const rewardIndex = db.loyaltyRewards.findIndex(r => r.clientId === client.id && r.status === "available" && r.createdAt.substring(0, 16) === rh.date.substring(0, 16));
        if (rewardIndex !== -1) {
          db.loyaltyRewards.splice(rewardIndex, 1);
        }
      });

      // Remove the related history entries
      db.loyaltyHistory = db.loyaltyHistory.filter(h => h.orderId !== order.id);

      // Create a warning notification
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        tenantId,
        title: "⚠️ Fidelidade Estornada",
        message: `A Ordem de Serviço #${order.id.substring(3, 7)} do cliente ${client.name} foi alterada de Concluída. Os selos, pontos ou cashbacks correspondentes foram removidos automaticamente.`,
        type: "warning",
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  });
}
