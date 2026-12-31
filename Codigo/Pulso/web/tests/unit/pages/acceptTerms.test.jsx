import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import authReducer, { setUser } from "@/store/slices/authSlice";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { ToastProvider } from "@/design-system/components/feedback";
import { ThemeProvider } from "@/components/ThemeProvider";
import * as authService from "@/services/authService";

vi.mock("@/services/authService");

function abrir(user) {
  const store = configureStore({ reducer: { auth: authReducer } });
  store.dispatch(setUser(user));
  render(
    <Provider store={store}>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/dashboard"]}>
            <Routes>
              <Route element={<ProtectedRoute />}>
                <Route path="dashboard" element={<p>Painel</p>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </Provider>,
  );
}

describe("aceite dos termos", () => {
  beforeEach(() => vi.resetAllMocks());

  it("segura a tela até aceitar e depois abre a que foi pedida", async () => {
    authService.aceitarTermos.mockResolvedValue({
      id: "u1",
      termosPendentes: false,
    });
    abrir({ id: "u1", termosPendentes: true });

    expect(screen.queryByText("Painel")).toBeNull();
    const continuar = screen.getByRole("button", { name: "Continuar" });
    expect(continuar.disabled).toBe(true);

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(continuar);

    await waitFor(() => expect(screen.getByText("Painel")).toBeTruthy());
  });

  it("não aparece para quem já aceitou", () => {
    abrir({ id: "u1", termosPendentes: false });
    expect(screen.getByText("Painel")).toBeTruthy();
  });
});
