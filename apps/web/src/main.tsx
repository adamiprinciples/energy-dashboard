import { createRoot } from "react-dom/client";
import App from "./app.tsx";
import "@mantine/core/styles.css";
import "./global.scss";
import { createTheme, MantineProvider } from "@mantine/core";

const theme = createTheme({
  /** Put your mantine theme override here */
});

createRoot(document.getElementById("root")!).render(
  <MantineProvider theme={theme}>
    <App />
  </MantineProvider>,
);
