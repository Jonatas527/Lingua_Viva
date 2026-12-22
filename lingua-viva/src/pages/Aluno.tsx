import { useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import logoRaposa from "../assets/images/logo_raposa.png";
import { raposaNeutra as raposaMenina, raposaAcerto, raposaErro, raposaPensando } from "../assets/mascote";
import "../styles/Aluno.css";

type AreaId = "letras" | "sons" | "palavras" | "silabas" | "fonetica";
type Aba = "inicio" | "aprender" | "progresso" | "perfil";

/* Ícones simples em SVG (sem emojis na tela inicial) */
const svgProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconeCasa = () => (<svg {...svgProps}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></svg>);
const IconeLivro = () => (<svg {...svgProps}><path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2Z" /><path d="M12 6v14" /></svg>);
const IconeTrofeu = () => (<svg {...svgProps}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4" /></svg>);
const IconePessoa = () => (<svg {...svgProps}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" /></svg>);
const IconeCoracao = () => (<svg {...svgProps}><path d="M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8.5 3.3c0 6.2-8.5 11.2-8.5 11.2Z" /></svg>);
const IconeSom = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="#1677d2" /><path d="M16 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="#ff8a00" strokeWidth="2" strokeLinecap="round" /></svg>);
const IconeBalao = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11.1c0 2.6 1.5 4.9 3.9 6.4L5 21l4.2-2c.9.2 1.8.3 2.8.3 5.5 0 10-3.6 10-8.2S17.5 3 12 3Z" fill="#1677d2" /><circle cx="8" cy="11" r="1.4" fill="#fff" /><circle cx="12" cy="11" r="1.4" fill="#fff" /><circle cx="16" cy="11" r="1.4" fill="#fff" /></svg>);
const IconeChama = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.8 3.2-.6 5-2 6.6C8.7 10.6 7.5 12 7.5 14a4.7 4.7 0 0 0 9.4 0c0-1.5-.7-2.8-1.5-4-.3 1-.9 1.7-1.8 2.1.4-3.2-.3-6.7-1.6-9.6Z" fill="#ff7a00" /><path d="M12 21.5a2.9 2.9 0 0 1-2.9-2.9c0-1.9 1.6-3 2.9-4.6 1.3 1.6 2.9 2.7 2.9 4.6A2.9 2.9 0 0 1 12 21.5Z" fill="#ffb020" /></svg>);
const IconeMedalha = ({ cor }: { cor: string }) => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 13.5 6 21l3-1.6L12 21l3-1.6L18 21l-2.5-7.5" fill="none" stroke={cor} strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="9" r="6" fill={cor} /><path d="m12 5.8 1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3 1-2Z" fill="#fff" /></svg>);

const IconeEstrelaCheia = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z" fill="#ffb020" stroke="#f59e0b" strokeWidth="1.4" strokeLinejoin="round" /></svg>);
const IconeEmail = () => (<svg {...svgProps}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>);
const IconeCalendario = () => (<svg {...svgProps}><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>);
const IconeCamera = () => (<svg {...svgProps}><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="14" r="3.6" /></svg>);
const IconeEngrenagem = () => (<svg {...svgProps}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></svg>);
const IconeSino = () => (<svg {...svgProps}><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></svg>);
const IconePaleta = () => (<svg {...svgProps}><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-.6-1.6-.6-2.5c0-1 .8-1.5 2-1.5H17a4.5 4.5 0 0 0 4.5-4.5C21.5 6.4 17.2 3 12 3Z" /><circle cx="7.5" cy="10" r="1.1" fill="currentColor" /><circle cx="11" cy="6.8" r="1.1" fill="currentColor" /><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor" /></svg>);
const IconeEscudo = () => (<svg {...svgProps}><path d="M12 3 5 5.5v5c0 4.8 3 8.4 7 10 4-1.6 7-5.2 7-10v-5L12 3Z" /><path d="m9 11.5 2.2 2.2L15.5 9" /></svg>);
const IconeAjuda = () => (<svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.3A2.6 2.6 0 1 1 12 12.4V14" /><circle cx="12" cy="17.2" r=".6" fill="currentColor" /></svg>);
const IconeCadeado = () => (<svg {...svgProps}><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /><circle cx="12" cy="15.2" r="1.4" fill="currentColor" /></svg>);
const IconeFormatura = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.5 9 12 14l9.5-5L12 4Z" fill="#0b2f5e" /><path d="M6.5 11.2V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.8l-5.5 2.9-5.5-2.9Z" fill="#1677d2" /><path d="M21.5 9v5" stroke="#ff8a00" strokeWidth="2" strokeLinecap="round" /></svg>);
const IconeSol = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="#ffb020" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" /></svg>);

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
  const [email, setEmail] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [foto, setFoto] = useState<string>(() => { try { return window.localStorage.getItem("linguaviva-aluno-foto") ?? ""; } catch { return ""; } });
  const [notificacoes, setNotificacoes] = useState<boolean>(() => { try { return window.localStorage.getItem("linguaviva-aluno-notificacoes") !== "off"; } catch { return true; } });
  const [configAberta, setConfigAberta] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!ativo || !data.user) return;
      setEmail(data.user.email ?? "");
      const meta = data.user.user_metadata ?? {};
      const nasc = meta.data_nascimento ?? meta.nascimento ?? meta.birthdate ?? meta.dataNascimento;
      if (typeof nasc === "string" && nasc) { setDataNascimento(nasc); return; }
      const { data: perfil } = await supabase.from("profiles").select("email, data_nascimento").eq("id", data.user.id).maybeSingle();
      if (!ativo || !perfil) return;
      const p = perfil as { email?: string | null; data_nascimento?: string | null };
      if (p.email) setEmail(p.email);
      if (p.data_nascimento) setDataNascimento(p.data_nascimento);
    }).catch(() => { /* e-mail é opcional na tela */ });
    return () => { ativo = false; };
  }, []);

  const trocarFoto = (arquivo: File | undefined) => {
    if (!arquivo) return;
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = 320; canvas.height = 320;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 320, 320);
        const dados = canvas.toDataURL("image/jpeg", 0.85);
        setFoto(dados);
        try { window.localStorage.setItem("linguaviva-aluno-foto", dados); } catch { /* foto fica só nesta sessão */ }
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const alternarNotificacoes = () => {
    setNotificacoes((v) => {
      try { window.localStorage.setItem("linguaviva-aluno-notificacoes", v ? "off" : "on"); } catch { /* idem */ }
      return !v;
    });
  };

  const nascimentoFormatado = (() => {
    if (!dataNascimento) return "";
    const d = new Date(`${dataNascimento.slice(0, 10)}T00:00:00`);
    return Number.isNaN(d.getTime()) ? dataNascimento : d.toLocaleDateString("pt-BR");
  })();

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

  const iconeArea = (id: AreaId) => {
    if (id === "letras") return <span className="aluno-abc" aria-hidden="true">A<span>B</span>C</span>;
    if (id === "sons") return <IconeSom />;
    if (id === "palavras") return <span className="aluno-icone-livro"><IconeLivro /></span>;
    if (id === "silabas") return (<span className="aluno-silabas" aria-hidden="true"><i>BA</i><i>BE</i></span>);
    return <IconeBalao />;
  };

  const areas = (
    <section aria-label="Áreas de aprendizado">
      <div className="aluno-secao-cabecalho">
        <h2 className="aluno-secao-titulo"><span className="aluno-icone-livro pequeno"><IconeLivro /></span> Áreas de aprendizado</h2>
        {aba === "inicio" && (
          <button type="button" className="aluno-ver-todas" onClick={() => setAba("aprender")}>Ver todas <span aria-hidden="true">→</span></button>
        )}
      </div>
      <div className="aluno-areas">
        {TRILHAS.map((t) => (
          <button key={t.id} type="button" className={`aluno-area ${t.classe}`} onClick={() => abrirTrilha(t)} aria-label={`${t.nome}. ${t.descricao}`}>
            {progresso.concluidas.includes(t.id) && <span className="aluno-feito" aria-label="Concluída">✓</span>}
            <span className="aluno-area-icone" aria-hidden="true">{iconeArea(t.id)}</span>
            <strong>{t.nome}</strong>
            <span className="aluno-seta" aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </section>
  );

  const rodapeProgresso = (
    <section className="aluno-rodape" aria-label="Sequência e conquistas">
      <div className="aluno-rodape-item">
        <span className="aluno-rodape-trofeu"><IconeTrofeu /></span>
        <div>
          <span>Sequência de dias</span>
          <strong><IconeChama /> {progresso.sequencia} {progresso.sequencia === 1 ? "dia" : "dias"}</strong>
        </div>
      </div>
      <div className="aluno-rodape-divisor" aria-hidden="true" />
      <div className="aluno-rodape-item">
        <div>
          <span>Suas Conquistas</span>
          <strong className="aluno-conquistas-linha">
            <span className="aluno-medalhas" aria-hidden="true">
              <IconeMedalha cor="#ff8a00" /><IconeMedalha cor="#14b8a6" /><IconeMedalha cor="#a855f7" />
            </span>
            {progresso.concluidas.length} {progresso.concluidas.length === 1 ? "conquista" : "conquistas"}
          </strong>
        </div>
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
          {([["inicio", <IconeCasa key="i" />, "Início"], ["aprender", <IconeLivro key="a" />, "Aprender"], ["progresso", <IconeTrofeu key="p" />, "Progresso"], ["perfil", <IconePessoa key="u" />, "Perfil"]] as [Aba, ReactNode, string][]).map(([id, icone, rotulo]) => (
            <button key={id} type="button" className={aba === id && !trilha ? "ativo" : ""} onClick={() => { setAba(id); fecharTrilha(); }}>
              <span className="aluno-nav-icone" aria-hidden="true">{icone}</span> {rotulo}
            </button>
          ))}
        </nav>
        <div className="aluno-sidebar-rodape">
          <span className="aluno-sidebar-coracao"><IconeCoracao /></span>
          <p>Aprender<br />também é se<br />divertir! <span className="aluno-coracao-cheio" aria-hidden="true">♥</span></p>
          <div className="aluno-sidebar-acoes">
            <button type="button" onClick={voltarSite}>Voltar ao site</button>
            <button type="button" onClick={sair}>Sair</button>
          </div>
        </div>
      </aside>

      <main className="aluno-main">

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
          <div className="perfil">
            <div className="perfil-topo">
              <div className="perfil-saudacao">
                <h1><span aria-hidden="true">👋</span> Olá, {primeiroNome}!</h1>
                <p>Aqui estão as suas informações:</p>
              </div>
              <div className="perfil-topo-acoes">
                <span className="perfil-xp"><IconeEstrelaCheia /> {progresso.xp} XP</span>
                <span className="perfil-avatar-mini" aria-hidden="true">
                  {foto ? <img src={foto} alt="" /> : primeiroNome.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>

            <div className="perfil-grade">
              <section className="perfil-card perfil-identidade" aria-label="Sua foto e nome">
                <div className="perfil-avatar-grande">
                  {foto ? <img src={foto} alt={`Foto de ${primeiroNome}`} /> : <span aria-hidden="true">{primeiroNome.charAt(0).toUpperCase()}</span>}
                  <label className="perfil-camera" aria-label="Trocar foto do perfil" title="Trocar foto">
                    <IconeCamera />
                    <input type="file" accept="image/*" onChange={(e) => trocarFoto(e.target.files?.[0])} />
                  </label>
                </div>
                <h2>{nome || primeiroNome}</h2>
                <span className="perfil-selo"><IconeFormatura /> Aluno</span>
                <p className="perfil-incrivel">Você é incrível! <IconeEstrelaCheia /></p>
              </section>

              <section className="perfil-card perfil-dados" aria-label="Meus dados e meu progresso">
                <div className="perfil-dados-coluna">
                  <h2><span className="perfil-icone-titulo"><IconePessoa /></span> Meus Dados</h2>
                  <ul className="perfil-lista-dados">
                    {email && (
                      <li><span className="perfil-dado-icone"><IconeEmail /></span><div><span>Email</span><strong>{email}</strong></div></li>
                    )}
                    {nascimentoFormatado && (
                      <li><span className="perfil-dado-icone"><IconeCalendario /></span><div><span>Data de nascimento</span><strong>{nascimentoFormatado}</strong></div></li>
                    )}
                    <li><span className="perfil-dado-icone estrela"><IconeEstrelaCheia /></span><div><span>Pontos acumulados</span><strong>{progresso.xp} XP</strong></div></li>
                  </ul>
                </div>
                <div className="perfil-progresso">
                  <h2>Meu Progresso</h2>
                  <div className="aluno-anel" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label={`${percentual}% das atividades concluídas`} style={{ background: `conic-gradient(#22c55e ${percentual}%, #dbeafe ${percentual}%)` }}>
                    <span>{percentual}%</span>
                  </div>
                  <p>Você já completou<br />{percentual}% das atividades!</p>
                </div>
              </section>

              <section className="perfil-card perfil-config" aria-label="Configurações">
                <h2><span className="perfil-icone-titulo"><IconeEngrenagem /></span> Configurações</h2>
                <div className="perfil-config-linha">
                  <span className="perfil-config-rotulo"><IconeSino /> Notificações</span>
                  <button type="button" role="switch" aria-checked={notificacoes} aria-label="Notificações" className={`perfil-toggle${notificacoes ? " ligado" : ""}`} onClick={alternarNotificacoes}>
                    <span />
                  </button>
                </div>
                <button type="button" className="perfil-config-linha botao" aria-expanded={configAberta === "tema"} onClick={() => setConfigAberta(configAberta === "tema" ? null : "tema")}>
                  <span className="perfil-config-rotulo"><IconePaleta /> Tema da plataforma</span>
                  <span className="perfil-config-valor"><IconeSol /> Claro <span aria-hidden="true">⌄</span></span>
                </button>
                {configAberta === "tema" && <p className="perfil-config-nota">Por enquanto o LínguaViva tem só o tema claro.</p>}
                <button type="button" className="perfil-config-linha botao" aria-expanded={configAberta === "privacidade"} onClick={() => setConfigAberta(configAberta === "privacidade" ? null : "privacidade")}>
                  <span className="perfil-config-rotulo"><IconeEscudo /> Privacidade e segurança</span>
                  <span aria-hidden="true">›</span>
                </button>
                {configAberta === "privacidade" && (
                  <p className="perfil-config-nota">Seu progresso, sua foto e a escolha de notificações ficam salvos neste aparelho. Seu nome e e-mail vêm da sua conta. Para sair da conta, use o botão Sair no menu.</p>
                )}
                <button type="button" className="perfil-config-linha botao" aria-expanded={configAberta === "ajuda"} onClick={() => setConfigAberta(configAberta === "ajuda" ? null : "ajuda")}>
                  <span className="perfil-config-rotulo"><IconeAjuda /> Ajuda e suporte</span>
                  <span aria-hidden="true">›</span>
                </button>
                {configAberta === "ajuda" && (
                  <p className="perfil-config-nota">Precisa de ajuda? Chame seu professor ou responsável, ou fale com a gente pela página de contato do site.</p>
                )}
              </section>

              <section className="perfil-card perfil-conquistas" aria-label="Minhas conquistas">
                <div className="perfil-conquistas-cabecalho">
                  <h2><span className="perfil-icone-titulo trofeu"><IconeTrofeu /></span> Minhas Conquistas</h2>
                  <button type="button" className="aluno-ver-todas" onClick={() => setAba("progresso")}>Ver todas <span aria-hidden="true">→</span></button>
                </div>
                <div className="perfil-medalhas">
                  {[
                    { nome: "Primeira atividade", feita: progresso.concluidas.length >= 1, cor: "dourada", icone: <IconeEstrelaCheia /> },
                    { nome: "Leitor curioso", feita: progresso.concluidas.length >= 3, cor: "verde", icone: <IconeLivro /> },
                    { nome: "Explorador de palavras", feita: progresso.concluidas.includes("palavras"), cor: "roxa", icone: <IconeTrofeu /> },
                  ].map((c) => (
                    <div key={c.nome} className={`perfil-medalha${c.feita ? "" : " bloqueada"}`}>
                      <span className={`perfil-medalha-circulo ${c.cor}`} aria-hidden="true">{c.feita ? c.icone : <IconeCadeado />}</span>
                      <span>{c.nome}</span>
                      <span className="perfil-medalha-status">{c.feita ? "Conquistada" : "Ainda não"}</span>
                    </div>
                  ))}
                  <div className="perfil-medalha bloqueada">
                    <span className="perfil-medalha-circulo cinza" aria-hidden="true"><IconeCadeado /></span>
                    <span>Em breve...</span>
                    <span className="perfil-medalha-status">Nova conquista</span>
                  </div>
                </div>
              </section>
            </div>

            <button type="button" className="perfil-voltar" onClick={() => setAba("inicio")}>
              <span aria-hidden="true">←</span> Voltar ao início
            </button>
            <img className="perfil-mascote" src={raposaMenina} alt="" aria-hidden="true" />
          </div>
        ) : (
          aba === "aprender" ? (
            <div className="aluno-aprender">
              {areas}
              {rodapeProgresso}
            </div>
          ) : (
          <div className="aluno-conteudo">
            <div className="aluno-topo-grade">
              <section className="aluno-banner">
                <span className="aluno-estrela e1" aria-hidden="true">★</span>
                <span className="aluno-estrela e2" aria-hidden="true">★</span>
                <span className="aluno-estrela e3" aria-hidden="true">★</span>
                <div className="aluno-banner-texto">
                  <h1>Olá, {primeiroNome}!</h1>
                  <p>Vamos aprender juntos?</p>
                  <button type="button" className="aluno-botao banner" onClick={() => abrirTrilha(TRILHAS.find((t) => !progresso.concluidas.includes(t.id)) ?? TRILHAS[0])}>
                    <span className="aluno-play" aria-hidden="true">▶</span> Continuar aprendendo
                  </button>
                </div>
                <img src={raposaMenina} alt="Mascote raposa do LínguaViva acenando" />
              </section>
              <section className="aluno-progresso-card" aria-label="Seu progresso">
                <div className="aluno-progresso-topo">
                  <button type="button" className="aluno-avatar" onClick={() => setAba("perfil")} aria-label={`Perfil de ${primeiroNome}`}>
                    {primeiroNome.charAt(0).toUpperCase()}
                  </button>
                </div>
                <h2>Seu progresso</h2>
                <div className="aluno-anel" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label={`${percentual}% das atividades concluídas`} style={{ background: `conic-gradient(#22c55e ${percentual}%, #dbeafe ${percentual}%)` }}>
                  <span>{percentual}%</span>
                </div>
                <p>Você já completou<br />{percentual}% das atividades!</p>
              </section>
            </div>
            {areas}
            {rodapeProgresso}
          </div>
          )
        )}
      </main>
    </div>
  );
}
