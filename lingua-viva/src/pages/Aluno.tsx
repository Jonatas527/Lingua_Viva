import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import logoRaposa from "../assets/images/logo_raposa.png";
import { raposaNeutra as raposaMenina, raposaAcerto, raposaErro, raposaPensando } from "../assets/mascote";
import "../styles/Aluno.css";

type AreaId = "letras" | "sons" | "palavras" | "silabas" | "fonetica";
type Aba = "inicio" | "aprender" | "progresso" | "perfil";

type Trilha = {
  id: AreaId;
  nome: string;
  descricao: string;
  icone: string;
  classe: string;
  licaoTitulo: string;
  destaque: string;
  explicacao: string;
  exemplo: string;
  audio: string;
  pergunta: string;
  opcoes: string[];
  correta: string;
  montarInstrucao: string;
  montarAlvo: string[];
  montarBanco: string[];
};

const TRILHAS: Trilha[] = [
  {
    id: "letras", nome: "Letras", descricao: "Conheça as letras do alfabeto!", icone: "ABC", classe: "area-letras",
    licaoTitulo: "A letra A", destaque: "A a", explicacao: "A letra A faz o som “á”.", exemplo: "A de avião, abelha e amor.", audio: "A. A de avião.",
    pergunta: "Qual palavra começa com a letra A?", opcoes: ["Bola", "Avião", "Casa", "Dado"], correta: "Avião",
    montarInstrucao: "Monte a palavra que começa com A:", montarAlvo: ["A", "V", "I", "Ã", "O"], montarBanco: ["O", "A", "I", "V", "Ã"],
  },
  {
    id: "sons", nome: "Sons", descricao: "Ouça e aprenda os sons!", icone: "🔊", classe: "area-sons",
    licaoTitulo: "Ouça o som", destaque: "BA", explicacao: "Juntando B com A, ouvimos o som “bá”.", exemplo: "BA de banana e de bala.", audio: "Bá. Banana.",
    pergunta: "Qual palavra começa com o som BA?", opcoes: ["Banana", "Mesa", "Pato", "Sol"], correta: "Banana",
    montarInstrucao: "Monte a palavra pelo som:", montarAlvo: ["BA", "NA", "NA"], montarBanco: ["NA", "BA", "NA"],
  },
  {
    id: "palavras", nome: "Palavras", descricao: "Descubra novas palavras!", icone: "📖", classe: "area-palavras",
    licaoTitulo: "Nova palavra", destaque: "BOLA", explicacao: "Bola é um brinquedo redondo para jogar.", exemplo: "Eu chuto a bola.", audio: "Bola. Eu chuto a bola.",
    pergunta: "O que usamos para chutar e jogar?", opcoes: ["Livro", "Bola", "Colher", "Sapato"], correta: "Bola",
    montarInstrucao: "Monte a frase:", montarAlvo: ["Eu", "chuto", "a", "bola"], montarBanco: ["bola", "Eu", "a", "chuto"],
  },
  {
    id: "silabas", nome: "Sílabas", descricao: "Forme sílabas e palavras!", icone: "BA BE", classe: "area-silabas",
    licaoTitulo: "Juntando sílabas", destaque: "CA + SA", explicacao: "CA junto com SA forma a palavra CASA.", exemplo: "CA-SA: casa.", audio: "Cá, sá. Casa.",
    pergunta: "CA + SA forma qual palavra?", opcoes: ["Cama", "Casa", "Copo", "Capa"], correta: "Casa",
    montarInstrucao: "Monte a palavra com as sílabas:", montarAlvo: ["CA", "SA"], montarBanco: ["SA", "CA"],
  },
  {
    id: "fonetica", nome: "Fonética", descricao: "Aprenda a falar melhor!", icone: "💬", classe: "area-fonetica",
    licaoTitulo: "Fale devagar", destaque: "PA-TO", explicacao: "Fale cada pedacinho: PA, depois TO.", exemplo: "PA-TO: pato.", audio: "Pá, tô. Pato.",
    pergunta: "Qual palavra falamos PA-TO?", opcoes: ["Gato", "Pato", "Rato", "Sapo"], correta: "Pato",
    montarInstrucao: "Monte a palavra pedacinho por pedacinho:", montarAlvo: ["PA", "TO"], montarBanco: ["TO", "PA"],
  },
];

type ProgressoLocal = { xp: number; concluidas: AreaId[]; sequencia: number };

function lerProgresso(): ProgressoLocal {
  try {
    const bruto = window.localStorage.getItem("linguaviva-aluno-progresso");
    if (bruto) return JSON.parse(bruto) as ProgressoLocal;
  } catch { /* progresso local opcional */ }
  return { xp: 0, concluidas: [], sequencia: 0 };
}

export default function Aluno({ nome }: { nome: string }) {
  const [aba, setAba] = useState<Aba>("inicio");
  const [trilha, setTrilha] = useState<Trilha | null>(null);
  const [etapa, setEtapa] = useState(0); // 0 lição, 1 quiz, 2 montar, 3 fim
  const [resposta, setResposta] = useState<string | null>(null);
  const [montadas, setMontadas] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<"acerto" | "erro" | null>(null);
  const [vidas, setVidas] = useState(5);
  const [progresso, setProgresso] = useState<ProgressoLocal>(lerProgresso);

  useEffect(() => {
    try { window.localStorage.setItem("linguaviva-aluno-progresso", JSON.stringify(progresso)); } catch { /* idem */ }
  }, [progresso]);

  const percentual = Math.round((progresso.concluidas.length / TRILHAS.length) * 100);
  const primeiroNome = useMemo(() => nome.trim().split(" ")[0] || "aluno", [nome]);

  const falar = (texto: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = "pt-BR";
    fala.rate = 0.85;
    window.speechSynthesis.speak(fala);
  };

  const abrirTrilha = (t: Trilha) => {
    setTrilha(t); setEtapa(0); setResposta(null); setMontadas([]); setFeedback(null); setVidas(5);
  };

  const fecharTrilha = () => { setTrilha(null); setFeedback(null); };

  const concluir = () => {
    if (!trilha) return;
    setProgresso((p) => ({
      xp: p.xp + (p.concluidas.includes(trilha.id) ? 10 : 50),
      concluidas: p.concluidas.includes(trilha.id) ? p.concluidas : [...p.concluidas, trilha.id],
      sequencia: Math.max(p.sequencia, 1),
    }));
    setEtapa(3); setFeedback(null);
  };

  const verificarQuiz = () => {
    if (!trilha || !resposta) return;
    if (resposta === trilha.correta) { setFeedback("acerto"); }
    else { setFeedback("erro"); setVidas((v) => Math.max(0, v - 1)); }
  };

  const verificarMontar = () => {
    if (!trilha) return;
    if (montadas.join(" ") === trilha.montarAlvo.join(" ")) concluir();
    else { setFeedback("erro"); setVidas((v) => Math.max(0, v - 1)); }
  };

  const sair = async () => { await supabase.auth.signOut(); };
  const voltarSite = () => window.dispatchEvent(new CustomEvent("linguaviva:voltar-site"));

  const areas = (
    <section aria-label="Áreas para aprender">
      <h2 className="aluno-secao-titulo">🎓 Escolha uma área para aprender:</h2>
      <div className="aluno-areas">
        {TRILHAS.map((t) => (
          <button key={t.id} type="button" className={`aluno-area ${t.classe}`} onClick={() => abrirTrilha(t)}>
            <span className="aluno-area-icone" aria-hidden="true">{t.icone}</span>
            <strong>{t.nome}</strong>
            <span>{t.descricao}</span>
            {progresso.concluidas.includes(t.id) && <span className="aluno-feito">✓ Concluída</span>}
            <span className="aluno-seta" aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="aluno-layout">
      <aside className="aluno-sidebar">
        <div className="aluno-logo">
          <img src={logoRaposa} alt="Mascote raposa do LínguaViva" />
          <span>Língua<strong>Viva</strong></span>
        </div>
        <nav aria-label="Menu do aluno">
          {([["inicio", "🏠", "Início"], ["aprender", "📖", "Aprender"], ["progresso", "🏆", "Progresso"], ["perfil", "👤", "Perfil"]] as [Aba, string, string][]).map(([id, icone, rotulo]) => (
            <button key={id} type="button" className={aba === id && !trilha ? "ativo" : ""} onClick={() => { setAba(id); fecharTrilha(); }}>
              <span aria-hidden="true">{icone}</span> {rotulo}
            </button>
          ))}
        </nav>
        <img className="aluno-sidebar-raposa" src={raposaMenina} alt="Mascote raposa do LínguaViva acenando" />
      </aside>

      <main className="aluno-main">
        <header className="aluno-topo">
          <h1>👋 Olá, {primeiroNome}! Vamos aprender juntos?</h1>
          <div className="aluno-topo-acoes">
            <span className="aluno-xp">⭐ {progresso.xp} XP</span>
            <button type="button" onClick={voltarSite}>← Voltar ao site</button>
            <button type="button" onClick={sair}>Sair</button>
          </div>
        </header>

        {trilha ? (
          <section className="aluno-atividade" aria-label={`Atividade de ${trilha.nome}`}>
            <div className="aluno-atividade-topo">
              <button type="button" className="aluno-fechar" onClick={fecharTrilha} aria-label="Fechar atividade">✕</button>
              <div className="aluno-barra" role="progressbar" aria-valuenow={etapa} aria-valuemin={0} aria-valuemax={3}>
                <span style={{ width: `${(etapa / 3) * 100}%` }} />
              </div>
              <span aria-label={`${vidas} vidas`}>❤️ {vidas}</span>
            </div>

            {feedback === "erro" ? (
              <div className="aluno-feedback erro">
                <img src={raposaErro} alt="Raposa triste" />
                <h2>Que pena! 😢</h2>
                <p>Não foi dessa vez, mas continue tentando!</p>
                <button type="button" className="aluno-botao principal" onClick={() => { setFeedback(null); setResposta(null); setMontadas([]); }}>Tentar novamente</button>
              </div>
            ) : feedback === "acerto" ? (
              <div className="aluno-feedback acerto">
                <img src={raposaAcerto} alt="Raposa comemorando" />
                <h2>Muito bem! 🎉</h2>
                <p>Você acertou!</p>
                <button type="button" className="aluno-botao principal" onClick={() => { setFeedback(null); setEtapa(2); }}>Continuar</button>
              </div>
            ) : etapa === 0 ? (
              <div className="aluno-cartao">
                <span className="aluno-etiqueta">{trilha.nome.toUpperCase()}</span>
                <h2>{trilha.licaoTitulo}</h2>
                <div className="aluno-destaque">{trilha.destaque}</div>
                <p>{trilha.explicacao}</p>
                <p className="aluno-exemplo">{trilha.exemplo}</p>
                <div className="aluno-botoes">
                  <button type="button" className="aluno-botao audio" onClick={() => falar(trilha.audio)}>🔊 Ouvir</button>
                  <button type="button" className="aluno-botao principal" onClick={() => setEtapa(1)}>Continuar</button>
                </div>
              </div>
            ) : etapa === 1 ? (
              <div className="aluno-cartao">
                <img className="aluno-pensando" src={raposaPensando} alt="Raposa pensando" />
                <span className="aluno-etiqueta">RESPONDA</span>
                <h2>{trilha.pergunta}</h2>
                <div className="aluno-opcoes">
                  {trilha.opcoes.map((opcao, i) => (
                    <button key={opcao} type="button" className={resposta === opcao ? "selecionada" : ""} onClick={() => setResposta(opcao)}>
                      <span>{String.fromCharCode(65 + i)}</span> {opcao}
                    </button>
                  ))}
                </div>
                <button type="button" className="aluno-botao principal" disabled={!resposta} onClick={verificarQuiz}>Verificar</button>
              </div>
            ) : etapa === 2 ? (
              <div className="aluno-cartao">
                <img className="aluno-pensando" src={raposaPensando} alt="Raposa pensando" />
                <span className="aluno-etiqueta">MONTE</span>
                <h2>{trilha.montarInstrucao}</h2>
                <div className="aluno-montadas" aria-live="polite">
                  {montadas.length ? montadas.map((p, i) => (
                    <button key={`${p}-${i}`} type="button" onClick={() => setMontadas(montadas.filter((_, j) => j !== i))}>{p}</button>
                  )) : <span>Toque nas palavras abaixo</span>}
                </div>
                <div className="aluno-banco">
                  {trilha.montarBanco.map((p, i) => (
                    <button key={`${p}-${i}`} type="button" onClick={() => setMontadas([...montadas, p])}>{p}</button>
                  ))}
                </div>
                <button type="button" className="aluno-botao principal" disabled={!montadas.length} onClick={verificarMontar}>Verificar</button>
              </div>
            ) : (
              <div className="aluno-feedback acerto">
                <img src={raposaAcerto} alt="Raposa comemorando" />
                <h2>Parabéns! 🎉</h2>
                <p>Você completou a atividade de {trilha.nome}!</p>
                <div className="aluno-stats">
                  <span>⭐ +50 XP</span><span>🎯 {percentual}% das áreas</span><span>❤️ {vidas} vidas</span>
                </div>
                <div className="aluno-botoes">
                  <button type="button" className="aluno-botao principal" onClick={fecharTrilha}>Continuar aprendendo</button>
                  <button type="button" className="aluno-botao" onClick={() => { fecharTrilha(); setAba("progresso"); }}>Ver progresso</button>
                </div>
              </div>
            )}
          </section>
        ) : aba === "progresso" ? (
          <section className="aluno-cartao aluno-pagina">
            <h2>Seu progresso</h2>
            <p>Você está indo muito bem, {primeiroNome}!</p>
            <div className="aluno-stats grande">
              <span>⭐ {progresso.xp} XP</span>
              <span>📚 {progresso.concluidas.length} de {TRILHAS.length} áreas concluídas</span>
              <span>🔥 {progresso.sequencia} dia de sequência</span>
              <span>🎯 {percentual}% concluído</span>
            </div>
            <div className="aluno-barra grande"><span style={{ width: `${percentual}%` }} /></div>
            <p className="aluno-nota">Por enquanto o progresso fica salvo neste aparelho. Quando as tabelas de atividades forem aprovadas, ele passa a salvar na conta.</p>
            <button type="button" className="aluno-botao principal" onClick={() => setAba("aprender")}>Continuar aprendendo</button>
          </section>
        ) : aba === "perfil" ? (
          <section className="aluno-cartao aluno-pagina">
            <img className="aluno-perfil-raposa" src={raposaMenina} alt="Mascote raposa do LínguaViva acenando" />
            <h2>{nome}</h2>
            <p>Aluno do LínguaViva · ⭐ {progresso.xp} XP</p>
            <div className="aluno-botoes">
              <button type="button" className="aluno-botao" onClick={voltarSite}>Voltar ao site</button>
              <button type="button" className="aluno-botao principal" onClick={sair}>Sair</button>
            </div>
          </section>
        ) : (
          <div className="aluno-conteudo">
            <div className="aluno-coluna">
              <section className="aluno-banner">
                <div>
                  <h2>Vamos aprender <strong>brincando!</strong></h2>
                  <button type="button" className="aluno-botao banner" onClick={() => abrirTrilha(TRILHAS.find((t) => !progresso.concluidas.includes(t.id)) ?? TRILHAS[0])}>
                    ▶ Continuar aprendendo
                  </button>
                </div>
                <img src={raposaMenina} alt="Mascote raposa do LínguaViva acenando" />
              </section>
              {areas}
            </div>
            <aside className="aluno-lateral">
              <section className="aluno-mini progresso">
                <h3>Seu Progresso</h3>
                <div className="aluno-anel" style={{ background: `conic-gradient(#22c55e ${percentual}%, #dbeafe ${percentual}%)` }}>
                  <span>{percentual}%</span>
                </div>
                <p>Você já completou {percentual}% das atividades!</p>
              </section>
              <section className="aluno-mini sequencia">
                <h3>📅 Sequência de dias</h3>
                <strong>🔥 {progresso.sequencia} {progresso.sequencia === 1 ? "dia" : "dias"}</strong>
                <p>{progresso.sequencia ? "Parabéns por manter sua sequência!" : "Faça uma atividade para começar!"}</p>
              </section>
              <section className="aluno-mini conquistas">
                <h3>🏆 Suas Conquistas</h3>
                <div className="aluno-medalhas" aria-hidden="true">🥇 📖 ⭐</div>
                <p>{progresso.concluidas.length} {progresso.concluidas.length === 1 ? "conquista desbloqueada" : "conquistas desbloqueadas"}!</p>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
