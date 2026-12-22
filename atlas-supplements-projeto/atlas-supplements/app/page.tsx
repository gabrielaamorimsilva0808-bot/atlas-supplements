
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Dumbbell,
  Search,
  ShieldCheck,
  Zap,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/types/product";

const money = (n: number | null) =>
  n == null
    ? "Consulte o preço"
    : n.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar produtos:", error.message);
        setError("Não foi possível carregar os produtos.");
        setProducts([]);
      } else {
        setProducts((data || []) as Product[]);
        setError("");
      }

      setLoaded(true);
    }

    load();
  }, []);

  const categories = [
    "Todos",
    ...Array.from(
      new Set(
        products
          .map((p) => p.category)
          .filter((v): v is string => !!v)
      )
    ),
  ];

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "Todos" || p.category === category) &&
          `${p.name} ${p.brand ?? ""} ${p.category ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [products, category, search]
  );

  const featured = filtered.filter((p) => p.is_featured);
  const offers = filtered.filter((p) => p.is_promotion);

  function card(p: Product) {
    const discount =
      p.old_price && p.price && p.old_price > p.price
        ? Math.round((1 - p.price / p.old_price) * 100)
        : null;

    return (
      <article
        className="product-card"
        key={p.id}
        style={{
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #303030",
          background: "linear-gradient(145deg, #191919, #101010)",
          boxShadow: "0 12px 35px rgba(0,0,0,0.25)",
          transition: "transform .25s, border-color .25s",
        }}
      >
        <div
          className="product-image"
          style={{
            height: "280px",
            background: "linear-gradient(145deg, #242424, #101010)",
            padding: "18px",
            position: "relative",
          }}
        >
          {discount && (
            <span className="discount">-{discount}%</span>
          )}

          {p.image_url ? (
            <img
              src={p.image_url}
              alt={p.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                padding: "10px",
              }}
            />
          ) : (
            <div className="image-placeholder">
              <Dumbbell size={48} />
            </div>
          )}
        </div>

        <div className="product-info" style={{ padding: "22px" }}>
          <span className="eyebrow">
            {p.brand || p.category || "ATLAS SELECTION"}
          </span>

          <h3 style={{ fontSize: "25px", marginTop: "12px" }}>
            {p.name}
          </h3>

          <p style={{ minHeight: "55px", lineHeight: "1.7" }}>
            {p.description}
          </p>

          <div className="prices" style={{ margin: "20px 0" }}>
            {p.old_price && (
              <del>{money(p.old_price)}</del>
            )}
            <strong style={{ fontSize: "22px" }}>
              {money(p.price)}
            </strong>
          </div>

          <a
            className="buy-button"
            href={p.affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              borderRadius: "5px",
              minHeight: "48px",
              fontSize: "11px",
            }}
          >
            VER PRODUTO <ArrowUpRight size={17} />
          </a>
        </div>
      </article>
    );
  }

  return (
    <main>
      <header className="header">
        <a className="brand" href="#">
          <span className="brand-mark">A</span>
          <span>
            ATLAS <b>SUPPLEMENTS</b>
            <small>SUA EVOLUÇÃO COMEÇA AQUI</small>
          </span>
        </a>

        <button
          className="mobile-menu"
          onClick={() => setMenu(!menu)}
          aria-label="Abrir menu"
        >
          {menu ? <X /> : <Menu />}
        </button>

        <nav className={menu ? "nav open" : "nav"}>
          <a href="#inicio" onClick={() => setMenu(false)}>Início</a>
          <a href="#produtos" onClick={() => setMenu(false)}>Produtos</a>
          <a href="#ofertas" onClick={() => setMenu(false)}>Ofertas</a>
          <a href="#sobre" onClick={() => setMenu(false)}>Sobre</a>
          <a className="admin-link" href="/admin">
            Área administrativa
          </a>
        </nav>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-text">
          <span className="kicker">
            <span /> PERFORMANCE • FOCO • EVOLUÇÃO
          </span>

          <h1>
            SUA EVOLUÇÃO
            <br />
            COMEÇA <em>AQUI.</em>
          </h1>

          <p>
            Encontre suplementos e produtos fitness selecionados para
            acompanhar sua jornada.
          </p>

          <div className="hero-actions">
            <a href="#produtos" className="primary-button">
              EXPLORAR PRODUTOS <ArrowUpRight size={18} />
            </a>
            <a href="#ofertas" className="text-button">
              VER OFERTAS
            </a>
          </div>

          <div className="hero-note">
            <ShieldCheck size={16} />
            Compra realizada com segurança nas lojas parceiras.
          </div>
        </div>

        <div className="hero-art">
          <div className="orange-orbit"></div>
          <div className="hero-stamp">
            ATLAS
            <br />
            <b>PERFORMANCE</b>
          </div>
          <div className="hero-number">
            01<span> / EVOLUÇÃO</span>
          </div>
        </div>
      </section>

      <section className="ticker">
        <span>FORÇA</span>
        <i>✦</i>
        <span>DISCIPLINA</span>
        <i>✦</i>
        <span>DESEMPENHO</span>
        <i>✦</i>
        <span>EVOLUÇÃO</span>
      </section>

      <section className="section" id="produtos">
        <div className="section-heading">
          <div>
            <span className="kicker">ENCONTRE O QUE PROCURA</span>
            <h2>
              NOSSOS <em>PRODUTOS</em>
            </h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar suplemento..."
            />
          </div>
        </div>

        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "filter active" : "filter"}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div
          className="product-grid"
          style={
            filtered.length === 1
              ? {
                  gridTemplateColumns: "minmax(280px, 380px)",
                  justifyContent: "center",
                }
              : undefined
          }
        >
          {!loaded ? (
            <p className="empty">Carregando produtos...</p>
          ) : error ? (
            <p className="empty">{error}</p>
          ) : filtered.length ? (
            filtered.map(card)
          ) : (
            <p className="empty">
              Ainda não temos produtos cadastrados. Em breve teremos novidades!
            </p>
          )}
        </div>
      </section>

      {offers.length > 0 && (
        <section className="offers" id="ofertas">
          <div className="offers-inner">
            <div>
              <span className="kicker">OPORTUNIDADES SELECIONADAS</span>
              <h2>
                OFERTAS <em>ESPECIAIS</em>
              </h2>
              <p>
                Confira os produtos em promoção e consulte as condições
                diretamente na loja parceira.
              </p>
            </div>

            <div className="offer-grid">
              {offers.map(card)}
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="kicker">SELEÇÃO ATLAS</span>
              <h2>
                EM <em>DESTAQUE</em>
              </h2>
            </div>
          </div>

          <div className="product-grid">
            {featured.map(card)}
          </div>
        </section>
      )}

      <section className="about" id="sobre">
        <div className="about-icon">
          <Zap size={34} />
        </div>

        <div>
          <span className="kicker">SOBRE A ATLAS</span>
          <h2>
            ESCOLHAS INTELIGENTES.
            <br />
            <em>EVOLUÇÃO CONSTANTE.</em>
          </h2>
          <p>
            Uma vitrine de produtos fitness para ajudar você a encontrar
            opções de diferentes marcas e lojas.
          </p>
        </div>
      </section>

      <footer className="footer">
        <a className="brand" href="#">
          <span className="brand-mark">A</span>
          <span>
            ATLAS <b>SUPPLEMENTS</b>
            <small>SUA EVOLUÇÃO COMEÇA AQUI</small>
          </span>
        </a>

        <p>
          Alguns links podem ser de afiliados. Podemos receber comissão
          por compras realizadas, sem custo adicional para você.
        </p>

        <span>
          © {new Date().getFullYear()} Atlas Supplements. Todos os direitos
          reservados.
        </span>
      </footer>
    </main>
  );
}
