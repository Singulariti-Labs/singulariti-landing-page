import { useLocation } from "react-router-dom";
import NotifyMeForm from "../components/NotifyMeForm";
import { getAuraSystem } from "../lib/aura";
import "./notify_me.css";

export default function NotifyMePage() {
  const { state } = useLocation();
  const system = state?.system === "windows" || state?.system === "macos"
    ? state.system
    : getAuraSystem();

  return (
    <section className="aura-signup" aria-labelledby="signup-title">
      <NotifyMeForm system={system} />
    </section>
  );
}
