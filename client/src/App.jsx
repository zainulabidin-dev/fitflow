import DashboardView from "./views/DashboardView.jsx";
import { useFitFlow } from "./hooks/useFitFlow.js";

export default function App() {
  const flow = useFitFlow();
  return <DashboardView flow={flow} />;
}
