import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ImageStudio from "../image-studio.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ImageStudio />
  </StrictMode>
);
