import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import { router } from "./router"
import "./index.css"
import SelectedStoreProvider from "./context/SelectedStoreProvider"
import { CartProvider } from "./context/Cartprovider"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SelectedStoreProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </SelectedStoreProvider>
  </StrictMode>,
)