
"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/types/product";
import {
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  ArrowLeft,
} from "lucide-react";

const blank = {
  name: "",
  description: "",
  brand: "",
  category: "Whey Protein",
  image_url: "",
  price: "",
  old_price: "",
  affiliate_url: "",
  affiliate_store: "",
  is_featured: false,
  is_promotion: false,
  is_best_seller: false,
  is_active: true,
  promotion_end_date: "",
};

const adminEmail = "brucedsigner69@gmail.com";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const currentEmail = data.session?.user.email?.trim().toLowerCase();

      if (currentEmail === adminEmail.toLowerCase()) {
        setUser(currentEmail);
      }
    });
  }, []);

  async function refresh() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setProducts((data || []) as Product[]);
    }
  }

  useEffect(() => {
    if (user) refresh();
  }, [user]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Supabase não conectado.");
      return;
    }

    setBusy(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    const signed = data.user?.email?.trim().toLowerCase();

    if (!signed || signed !== adminEmail.trim().toLowerCase()) {
      setMessage(
        `E-mail recebido pelo Supabase: ${signed || "vazio"}`
      );

      await supabase.auth.signOut();
      return;
    }

    setUser(signed);
    setMessage("");
  }

  async function logout() {
    await supabase?.auth.signOut();
    setUser(null);
    setPassword("");
  }

  function edit(p: Product) {
    setEditing(p.id);

    setForm({
      name: p.name,
      description: p.description || "",
      brand: p.brand || "",
      category: p.category || "Outros",
      image_url: p.image_url || "",
      price: p.price?.toString() || "",
      old_price: p.old_price?.toString() || "",
      affiliate_url: p.affiliate_url,
      affiliate_store: p.affiliate_store || "",
      is_featured: p.is_featured,
      is_promotion: p.is_promotion,
      is_best_seller: p.is_best_seller,
      is_active: p.is_active,
      promotion_end_date: p.promotion_end_date || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function upload(file?: File) {
    if (!file || !supabase) return;

    const ext = file.name.split(".").pop() || "jpg";
    const path = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);

    setForm((f) => ({ ...f, image_url: data.publicUrl }));
  }

  async function save(e: FormEvent) {
    e.preventDefault();

    if (!supabase) return;

    setBusy(true);

    const payload = {
      ...form,
      price: form.price ? Number(form.price) : null,
      old_price: form.old_price ? Number(form.old_price) : null,
      promotion_end_date: form.promotion_end_date || null,
    };

    const result = editing
      ? await supabase.from("products").update(payload).eq("id", editing)
      : await supabase.from("products").insert(payload);

    setBusy(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage("Produto salvo com sucesso!");
    setForm(blank);
    setEditing(null);
    refresh();
  }

  async function remove(id: string) {
    if (!supabase || !confirm("Deseja excluir este produto?")) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    setMessage(error?.message || "Produto excluído.");
    refresh();
  }

  if (!user) {
    return (
      <main className="admin-shell">
        <a href="/" className="back-link">
          <ArrowLeft size={16} /> Voltar à loja
        </a>

        <form className="login-card" onSubmit={login}>
          <div className="brand-mark large">A</div>
          <span className="kicker">ACESSO RESTRITO</span>
          <h1>
            PAINEL <em>ATLAS</em>
          </h1>
          <p>Entre com o e-mail administrativo autorizado.</p>

          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="primary-button full" disabled={busy}>
            <LogIn size={17} />
            {busy ? "ENTRANDO..." : "ENTRAR"}
          </button>

          {message && <p className="notice">{message}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <div className="admin-top">
        <a href="/" className="back-link">
          <ArrowLeft size={16} /> Ver loja
        </a>

        <button className="outline-button" onClick={logout}>
          <LogOut size={16} /> Sair
        </button>
      </div>

      <div className="admin-content">
        <span className="kicker">GERENCIAMENTO</span>
        <h1>
          PAINEL <em>ADMINISTRATIVO</em>
        </h1>
        <p className="muted">Conectado como {user}</p>

        <form className="admin-form" onSubmit={save}>
          <h2>{editing ? "Editar produto" : "Cadastrar produto"}</h2>

          <div className="form-grid">
            <label>
              Nome do produto
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />
            </label>

            <label>
              Marca
              <input
                value={form.brand}
                onChange={(e) =>
                  setForm({ ...form, brand: e.target.value })
                }
              />
            </label>

            <label>
              Categoria
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {[
                  "Whey Protein",
                  "Creatina",
                  "Pré-treino",
                  "Hipercalóricos",
                  "Vitaminas",
                  "Aminoácidos",
                  "Termogênicos",
                  "Barras de Proteína",
                  "Acessórios Fitness",
                  "Outros",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Loja parceira
              <input
                value={form.affiliate_store}
                onChange={(e) =>
                  setForm({ ...form, affiliate_store: e.target.value })
                }
              />
            </label>

            <label>
              Preço atual (R$)
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
              />
            </label>

            <label>
              Preço anterior (R$)
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.old_price}
                onChange={(e) =>
                  setForm({ ...form, old_price: e.target.value })
                }
              />
            </label>

            <label className="wide">
              Link de afiliado
              <input
                type="url"
                value={form.affiliate_url}
                onChange={(e) =>
                  setForm({ ...form, affiliate_url: e.target.value })
                }
                required
              />
            </label>

            <label className="wide">
              Imagem do produto (URL)
              <input
                value={form.image_url}
                onChange={(e) =>
                  setForm({ ...form, image_url: e.target.value })
                }
                placeholder="https://..."
              />
            </label>

            <label className="wide upload-label">
              <Upload size={16} /> Enviar imagem do computador
              <input
                type="file"
                accept="image/*"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>

            <label className="wide">
              Descrição
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>

            <label>
              Fim da promoção
              <input
                type="date"
                value={form.promotion_end_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    promotion_end_date: e.target.value,
                  })
                }
              />
            </label>
          </div>

          <div className="checks">
            {[
              ["is_featured", "Destacar na página inicial"],
              ["is_promotion", "Está em promoção"],
              ["is_best_seller", "Mais vendido"],
              ["is_active", "Produto ativo"],
            ].map(([k, label]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!form[k as keyof typeof form]}
                  onChange={(e) =>
                    setForm({ ...form, [k]: e.target.checked })
                  }
                />
                {label}
              </label>
            ))}
          </div>

          <div className="form-actions">
            <button className="primary-button" disabled={busy}>
              <Plus size={17} />
              {busy ? "SALVANDO..." : "SALVAR PRODUTO"}
            </button>

            {editing && (
              <button
                type="button"
                className="outline-button"
                onClick={() => {
                  setEditing(null);
                  setForm(blank);
                }}
              >
                Cancelar edição
              </button>
            )}
          </div>

          {message && <p className="notice">{message}</p>}
        </form>

        <section className="admin-list">
          <h2>Produtos cadastrados ({products.length})</h2>

          {products.map((p) => (
            <div className="admin-product" key={p.id}>
              <div>
                <strong>{p.name}</strong>
                <small>
                  {p.category} • {p.is_active ? "Ativo" : "Inativo"}
                </small>
              </div>

              <div className="admin-actions">
                <button onClick={() => edit(p)} aria-label="Editar">
                  <Pencil size={17} />
                </button>
                <button
                  onClick={() => remove(p.id)}
                  aria-label="Excluir"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
