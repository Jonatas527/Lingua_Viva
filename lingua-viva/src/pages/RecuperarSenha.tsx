import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import logoRaposa from "../assets/images/logo_raposa.png";
import "../styles/Login.css";

export default function RecuperarSenha({ onConcluir }: { onConcluir: () => void }) {
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (senha.length < 6) { setMensagem("A senha precisa ter pelo menos 6 caracteres."); return; }
    if (senha !== confirmacao) { setMensagem("As senhas não são iguais. Confira e tente de novo."); return; }
    setCarregando(true); setMensagem("");
    const { error } = await supabase.auth.updateUser({ password: senha });
    setCarregando(false);
    if (error) { setMensagem("Não foi possível trocar a senha. Peça um novo link de recuperação."); return; }
    await supabase.auth.signOut();
    onConcluir();
  };

  return (
    <main className="login-page">
      <section className="login-container">
        <div className="login-card">
          <div className="login-form-area">
            <img src={logoRaposa} alt="Mascote raposa do LínguaViva" style={{ width: 64, height: 64, objectFit: "contain" }} />
            <h1>Criar nova senha</h1>
            <p className="login-description">Digite a nova senha da sua conta LínguaViva.</p>
            <form onSubmit={enviar}>
              <div className="login-field">
                <label htmlFor="nova-senha">Nova senha</label>
                <input id="nova-senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="new-password" />
              </div>
              <div className="login-field">
                <label htmlFor="confirmar-senha">Confirmar nova senha</label>
                <input id="confirmar-senha" type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} required autoComplete="new-password" />
              </div>
              {mensagem && <p role="alert" style={{ color: "#b42318" }}>{mensagem}</p>}
              <button type="submit" className="login-submit" disabled={carregando}>
                {carregando ? "Salvando..." : "Salvar nova senha"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
