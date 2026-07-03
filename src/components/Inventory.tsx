/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Package,
  Search,
  Plus,
  Edit,
  Trash,
  Tag,
  AlertTriangle,
  CheckCircle,
  X,
  TrendingUp
} from "lucide-react";
import { Tenant, User as AppUser, ProductItem } from "../types";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";

interface InventoryProps {
  tenant: Tenant;
  user: AppUser;
  products: ProductItem[];
  onRefreshData: () => void;
}

export default function Inventory({
  tenant,
  user,
  products,
  onRefreshData
}: InventoryProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Form modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);

  // Fields
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formCategory, setFormCategory] = useState("Insumos");
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formStock, setFormStock] = useState<number>(10);
  const [formMinStock, setFormMinStock] = useState<number>(3);

  const handleOpenCreate = () => {
    setEditProductId(null);
    setFormName("");
    setFormSku("");
    setFormCategory("Insumos");
    setFormPrice(0);
    setFormStock(10);
    setFormMinStock(3);
    setModalOpen(true);
  };

  const handleOpenEdit = (p: ProductItem) => {
    setEditProductId(p.id);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormCategory(p.category);
    setFormPrice(p.price);
    setFormStock(p.stock);
    setFormMinStock(p.minStock);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || formPrice < 0 || formStock < 0) {
      alert("Por favor, preencha todos os campos obrigatórios corretamente.");
      return;
    }

    const skuCode = formSku ? formSku.toUpperCase() : `SKU-${Date.now().toString().substring(6)}`;

    DatabaseService.executeAction((db) => {
      if (editProductId) {
        const found = db.products.find(p => p.id === editProductId);
        if (found) {
          found.name = formName;
          found.sku = skuCode;
          found.category = formCategory;
          found.price = formPrice;
          found.stock = formStock;
          found.minStock = formMinStock;
        }
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Editou o insumo ${formName} no estoque`, "Insumos");
      } else {
        const newProduct: ProductItem = {
          id: `p-${Date.now()}`,
          tenantId: tenant.id,
          name: formName,
          sku: skuCode,
          category: formCategory,
          price: formPrice,
          costPrice: formPrice * 0.45,
          stock: formStock,
          minStock: formMinStock
        };
        db.products.unshift(newProduct);
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Cadastrou o novo insumo ${formName} no estoque`, "Insumos");
      }
    });

    setModalOpen(false);
    onRefreshData();
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Deseja remover permanentemente o insumo ${name} do estoque?`)) return;

    DatabaseService.executeAction((db) => {
      db.products = db.products.filter(p => p.id !== id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Removeu o insumo ${name} do estoque`, "Insumos");
    onRefreshData();
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "all" ? true : p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  return (
    <div className="space-y-6">
      
      {/* LOW STOCK CRITICAL ALERTS BANNER */}
      {lowStockCount > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl text-left flex items-center gap-3 text-rose-500 animate-pulse">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div className="text-xs font-semibold">
            <span className="font-extrabold block">Insumos em Nível Crítico!</span>
            <p className="text-rose-400 mt-0.5">Existem {lowStockCount} produtos operacionais ou itens de vitrine abaixo do estoque de segurança mínimo estabelecido.</p>
          </div>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
        <div className="flex flex-1 gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar por nome do insumo ou SKU..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="all">Todas as Linhas</option>
            <option value="Insumos">Insumos (Fórmula / Shampoos)</option>
            <option value="Equipamento">Equipamentos e Acessórios</option>
            <option value="Vitrine">Itens de Vitrine (PDV)</option>
          </select>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Adicionar ao Estoque
        </button>
      </div>

      {/* PRODUCTS / MATERIALS TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Insumo / Material</th>
                <th className="px-6 py-4">SKU Fabricante</th>
                <th className="px-6 py-4">Linha de Estoque</th>
                <th className="px-6 py-4">Preço Venda (un)</th>
                <th className="px-6 py-4">Quantidade</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-semibold text-slate-600 dark:text-slate-300">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <Package className="w-8 h-8 text-slate-300 dark:text-slate-800 mx-auto mb-2" />
                    Nenhum material cadastrado correspondente ao filtro.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isOutOfStock = p.stock <= 0;
                  const isLowStock = p.stock <= p.minStock;

                  return (
                    <tr key={p.id} className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-850/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-450 flex items-center justify-center font-extrabold">
                            <Package className="w-4.5 h-4.5" />
                          </div>
                          <span className="font-extrabold text-slate-900 dark:text-white block">{p.name}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono font-bold text-slate-450 text-[11px]">
                        {p.sku}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-850 text-[10px] font-bold">
                          <Tag className="w-3.5 h-3.5 text-slate-400" />
                          {p.category}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-slate-100 text-[11px]">
                        R$ {p.price.toFixed(2)}
                      </td>

                      <td className="px-6 py-4 font-mono font-bold text-[11px]">
                        {p.stock} un <span className="text-[9px] text-slate-400 font-normal">(Mín: {p.minStock})</span>
                      </td>

                      <td className="px-6 py-4">
                        {isOutOfStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[9px] font-bold">
                            ESGOTADO
                          </span>
                        ) : isLowStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[9px] font-bold">
                            BAIXO ESTOQUE
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[9px] font-bold">
                            SAUDÁVEL
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-blue-500 transition-colors"
                            title="Editar Insumo"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Excluir do Estoque"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL REGISTER PRODUCT */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {editProductId ? "Editar Insumo de Estoque" : "Adicionar Material ao Estoque"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Nome do Insumo / Produto</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Cera de Carnaúba Líquida Premium"
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">SKU / Código Fábrica</label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="M-3401"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Linha de Estoque</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="Insumos">Insumos (Fórmula / Shampoos)</option>
                    <option value="Equipamento">Equipamentos e Acessórios</option>
                    <option value="Vitrine">Itens de Vitrine (PDV)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Estoque Atual</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    placeholder="10"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Estoque Mínimo</label>
                  <input
                    type="number"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    placeholder="3"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Valor Unitário</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    placeholder="89.90"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                {editProductId ? "Salvar Alterações" : "Salvar Insumo no Estoque"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
