import "./style.css";
import { start } from "./startup";
const artwork = document.querySelector<HTMLImageElement>("#horizon");
const status = document.querySelector<HTMLElement>('[role="status"]');
if (!artwork || !status) throw new Error("Missing startup elements");
void start(artwork, status);
