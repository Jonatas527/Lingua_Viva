import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import logoRaposa from "../assets/images/logo_raposa.png";
import { raposaMeninaFone } from "../assets/mascote";
import "../styles/Aluno.css";

type AlunoLista = { id: string; nome: string; criado_em: string };

export default function AreaPerfil({ perfil, nome }: { perfil: "Professor" | "Responsável"; nome: string }) {
  const [alunos, setAlunos] = useState<AlunoLista[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    supabase.from("profiles").select("id, nome, criado_em").eq("tipo_perfil", "Aluno")
      .order("criado_em", { ascending: false })
      .then(({ data, error }) => {
        if (!ativo) return;
        if (!error && data) setAlunos(data as AlunoLista[]);
        setCarregando(false);
      });
    return () => { ativo = false; };
  }, []);

  const sair = async () => { await supabase.auth.signOut(); };
  const voltarSite = () => window.dispatchEvent(new CustomEvent("linguaviva:voltar-site"));

  return (
    <div className="aluno-layout">
      <aside className="aluno-sidebar">
        <div className="aluno-logo">
          <img src={logoRaposa} alt="Mascote raposa do LínguaViva" />
          <span>Língua<strong>Viva</strong></span>
        </div>
        <nav aria-label={`Menu do ${perfil.toLowerCase()}`}>
          <button type="button" className="ativo">🏠 Início</button>
          <button type="button" onClick={voltarSite}>🌐 Voltar ao site</button>
          <button type="button" onClick={sair}>🚪 Sair</button>
        </nav>
        <img className="aluno-sidebar-raposa" src={raposaMeninaFone} alt="Raposa do LínguaViva com uma menina de fone" />
      </aside>
      <main className="aluno-main">
        <header className="aluno-topo">
          <h1>👋 Olá, {nome.trim().split(" ")[0] || perfil.toLowerCase()}!</h1>
          <div className="aluno-topo-acoes">
            <span className="aluno-xp">{perfil === "Professor" ? "📚 Professor" : "❤️ Responsável"}</span>
            <button type="button" onClick={sair}>Sair</button>
          </div>
        </header>
        <section className="aluno-cartao aluno-pagina">
          <h2>{perfil === "Professor" ? "Seus alunos" : "Acompanhe a criança"}</h2>
          <p>
            {perfil === "Professor"
              ? "As atividades de Letras, Sons, Palavras, Sílabas e Fonética já estão na área do aluno. O progresso de cada aluno aparece aqui quando as tabelas de atividades forem aprovadas e ligadas."
              : "A criança já pode brincar e aprender nas atividades de Letras, Sons, Palavras, Sílabas e Fonética na área do aluno. O progresso salvo na conta aparece aqui quando as tabelas de atividades forem aprovadas e ligadas."}
          </p>
          {carregando ? <p>Carregando alunos…</p> : alunos.length === 0 ? (
            <p>Nenhum aluno cadastrado ainda. Peça ao gestor para cadastrar em Gerenciamento de usuários.</p>
          ) : (
            <div className="aluno-opcoes">
              {alunos.map((a) => (
                <div key={a.id} className="aluno-stats" style={{ justifyContent: "flex-start" }}>
                  <span>🎓 {a.nome}</span>
                  <span>desde {new Date(a.criado_em).toLocaleDateString("pt-BR")}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
