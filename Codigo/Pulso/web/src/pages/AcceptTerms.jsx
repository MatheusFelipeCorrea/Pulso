import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { Button, Checkbox, useToast } from "@/design-system/components";
import { useAppDispatch } from "@/store/hooks";
import { clearUser, setUser } from "@/store/slices/authSlice";
import * as authService from "@/services/authService";

/** Última etapa antes do Pulso: aparece no lugar da tela pedida até a pessoa aceitar. */
export default function AcceptTerms() {
  const toast = useToast();
  const dispatch = useAppDispatch();
  const [aceito, setAceito] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const continuar = async (event) => {
    event.preventDefault();
    setSalvando(true);
    try {
      dispatch(setUser(await authService.aceitarTermos()));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Não deu para salvar. Tente de novo.",
      );
      setSalvando(false);
    }
  };

  const sair = async () => {
    try {
      await authService.logout();
    } finally {
      dispatch(clearUser());
    }
  };

  return (
    <AuthLayout activeAuth="login" heroVariant="login">
      <div className="auth-card">
        <div className="auth-card-icon">
          <ShieldCheck size={28} strokeWidth={1.75} />
        </div>
        <h1 className="auth-card-title">Só falta isso</h1>
        <p className="auth-card-subtitle">
          Antes de entrar, dá uma olhada em como o Pulso funciona e cuida dos
          seus dados.
        </p>

        <form onSubmit={continuar} className="auth-form">
          <Checkbox
            checked={aceito}
            onChange={setAceito}
            label={
              <span className="text-sm leading-snug text-[var(--ds-color-text-secondary)]">
                Eu aceito os{" "}
                <Link
                  to="/termos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-terms-link"
                >
                  Termos de Uso
                </Link>{" "}
                e a{" "}
                <Link
                  to="/privacidade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-terms-link"
                >
                  Política de Privacidade
                </Link>
                .
              </span>
            }
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={salvando}
            disabled={!aceito || salvando}
          >
            Continuar
          </Button>
        </form>

        <p className="auth-card-footer">
          <button type="button" className="auth-footer-link" onClick={sair}>
            Sair da conta
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}
