
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Sidebar from "../components/Sidebar";
import GerenciamentoUsuarios from "../components/GerenciamentoUsuarios";
import "../styles/Gestor.css";

type ItemMenu =
  | "Visão geral"
  | "Professor"
  | "Responsável"
  | "Gestor"
  | "Configurações";


type UsuarioPerfil = { id: string; nome: string; email: string | null; criado_em: string };

function ListaPorPerfil({ tipo }: { tipo: "Professor" | "Responsável" }) {
  const [usuarios, setUsuarios] = useState<UsuarioPerfil[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  useEffect(() => {
    let ativo = true;
    supabase.from("profiles").select("id, nome, email, criado_em")
      .eq("tipo_perfil", tipo).order("criado_em", { ascending: false })
      .then(({ data, error }) => {
        if (!ativo) return;
        if (error) setErro("Não foi possível carregar. Tente de novo.");
        else setUsuarios((data || []) as UsuarioPerfil[]);
        setCarregando(false);
      });
    return () => { ativo = false; };
  }, [tipo]);
  return (
    <section className="gestor-secao">
      <div className="gestor-secao-cabecalho"><div>
        <h2>{tipo === "Professor" ? "Professores" : "Responsáveis"}</h2>
        <p>Usuários cadastrados com este perfil.</p>
      </div></div>
      {carregando ? <p>Carregando…</p> : erro ? <p>{erro}</p> :
        usuarios.length === 0 ? <p>Nenhum {tipo.toLowerCase()} cadastrado ainda. Cadastre em Gestor → Gerenciamento de usuários.</p> : (
        <ul className="gestor-lista-usuarios">
          {usuarios.map((u) => (
            <li key={u.id}><strong>{u.nome}</strong><span>{u.email || "sem e-mail"}</span>
            <small>desde {new Date(u.criado_em).toLocaleDateString("pt-BR")}</small></li>
          ))}
        </ul>)}
    </section>
  );
}

function Gestor() {
  const [paginaAtiva, setPaginaAtiva] =
    useState<ItemMenu>("Visão geral");

  const [contagens, setContagens] = useState({ alunos: 0, professores: 0, responsaveis: 0 });
  useEffect(() => {
    let ativo = true;
    supabase.from("profiles").select("tipo_perfil").then(({ data, error }) => {
      if (!ativo || error || !data) return;
      setContagens({
        alunos: data.filter((u) => u.tipo_perfil === "Aluno").length,
        professores: data.filter((u) => u.tipo_perfil === "Professor").length,
        responsaveis: data.filter((u) => u.tipo_perfil === "Responsável").length,
      });
    });
    return () => { ativo = false; };
  }, []);

  async function sair() {
    await supabase.auth.signOut();
    voltarParaInicio();
  }

  function voltarParaInicio() {
    window.dispatchEvent(
      new Event("linguaviva:voltar-site")
    );
  }

  return (
    <div className="gestor-layout">
      <Sidebar
        paginaAtiva={paginaAtiva}
        onNavegar={setPaginaAtiva}
      />

      <main className="gestor-conteudo">
        <header className="gestor-header">
          <div>
            <span className="gestor-breadcrumb">
              Painel administrativo / {paginaAtiva}
            </span>

            <h1>
              {paginaAtiva === "Visão geral"
                ? "Visão geral"
                : paginaAtiva === "Gestor"
                ? "Gerenciamento de usuários"
                : paginaAtiva}
            </h1>

            <p>Bem-vindo ao painel administrativo do LínguaViva!</p>
          </div>

          <div className="gestor-header-direita">
            <button
              type="button"
              className="gestor-voltar-site"
              onClick={voltarParaInicio}
            >
              ← Voltar ao site
            </button>

            <button type="button" className="gestor-voltar-site" onClick={sair}>
              Sair
            </button>

            <button
              type="button"
              className="gestor-notificacao"
              aria-label="Notificações"
            >
              ♧
              <span />
            </button>

            <div className="gestor-usuario">
              <div className="gestor-avatar">G</div>
              <div>
                <strong>Gestor</strong>
                <span>Administrador</span>
              </div>
            </div>
          </div>
        </header>

        {paginaAtiva === "Gestor" ? (
          <GerenciamentoUsuarios />
        ) : paginaAtiva === "Visão geral" ? (
          <>
            <section className="gestor-boas-vindas">
              <div>
                <span>PAINEL DE CONTROLE</span>
                <h2>Olá, Gestor! 👋</h2>
                <p>
                  Acompanhe o desempenho e gerencie sua plataforma
                  educacional.
                </p>
              </div>

              <div className="gestor-boas-vindas-icone">🦊</div>
            </section>

            <section className="gestor-indicadores">
              <article className="gestor-card-indicador">
                <div className="gestor-card-topo">
                  <span>Total de alunos</span>
                  <div className="gestor-card-icone azul">♙</div>
                </div>
                <strong>{contagens.alunos}</strong>
                <small>Alunos cadastrados</small>
              </article>

              <article className="gestor-card-indicador">
                <div className="gestor-card-topo">
                  <span>Alunos ativos</span>
                  <div className="gestor-card-icone verde">✓</div>
                </div>
                <strong>{contagens.alunos}</strong>
                <small>Alunos cadastrados</small>
              </article>

              <article className="gestor-card-indicador">
                <div className="gestor-card-topo">
                  <span>Professores</span>
                  <div className="gestor-card-icone roxo">♧</div>
                </div>
                <strong>{contagens.professores}</strong>
                <small>Professores cadastrados</small>
              </article>

              <article className="gestor-card-indicador">
                <div className="gestor-card-topo">
                  <span>Responsáveis</span>
                  <div className="gestor-card-icone laranja">♡</div>
                </div>
                <strong>{contagens.responsaveis}</strong>
                <small>Responsáveis cadastrados</small>
              </article>
            </section>

            <section className="gestor-secao">
              <div className="gestor-secao-cabecalho">
                <div>
                  <h2>Gerenciamento</h2>
                  <p>Acesse rapidamente as áreas da plataforma.</p>
                </div>
              </div>

              <div className="gestor-gerenciamento">
                {[
                  {
                    titulo: "Professores",
                    descricao: "Gerencie os professores da plataforma.",
                    icone: "♙",
                    destino: "Professor" as ItemMenu,
                  },
                  {
                    titulo: "Responsáveis",
                    descricao: "Gerencie os responsáveis cadastrados.",
                    icone: "♡",
                    destino: "Responsável" as ItemMenu,
                  },
                  {
                    titulo: "Gestores",
                    descricao: "Gerencie os acessos administrativos.",
                    icone: "▦",
                    destino: "Gestor" as ItemMenu,
                  },
                ].map((item) => (
                  <button
                    key={item.destino}
                    type="button"
                    className="gestor-gerenciamento-card"
                    onClick={() => setPaginaAtiva(item.destino)}
                  >
                    <span className="gestor-gerenciamento-icone">
                      {item.icone}
                    </span>

                    <strong>{item.titulo}</strong>
                    <span>{item.descricao}</span>
                    <small>Gerenciar →</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="gestor-secao gestor-atividade">
              <div>
                <h2>Atividade recente</h2>
                <p>As atividades da plataforma aparecerão aqui.</p>
              </div>

              <div className="gestor-atividade-vazia">
                <span>📋</span>
                <strong>Nenhuma atividade registrada</strong>
                <p>
                  Quando houver movimentações, elas serão exibidas aqui.
                </p>
              </div>
            </section>
          </>
        ) : paginaAtiva === "Professor" || paginaAtiva === "Responsável" ? (
          <ListaPorPerfil tipo={paginaAtiva} />
        ) : (
          <section className="gestor-secao">
            <h2>Configurações</h2>
            <p><strong>Site ao vivo:</strong> lingua-viva-jj.vercel.app</p>
            <p><strong>Usuários:</strong> cadastro e edição em Gestor → Gerenciamento de usuários.</p>
            <p><strong>Atividades e progresso:</strong> as áreas Letras, Sons, Palavras, Sílabas e Fonética já funcionam na área do aluno. Salvar o progresso na conta depende de aprovar e rodar o SQL em supabase/schema-atividades.sql no Supabase.</p>
            <p><strong>Senha:</strong> para trocar, saia e use “Esqueceu a senha?” na tela de login do Gestor.</p>
            <button type="button" className="gestor-voltar-site" onClick={() => setPaginaAtiva("Gestor")}>
              Abrir Gerenciamento de usuários
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default Gestor;
