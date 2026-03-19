import { createBrowserRouter } from "react-router-dom";
import { Home } from "./pages/Home";
import { DetailsCoin } from "./pages/DetalisCoin";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    children: [
      { path: "/", element: <Home /> },
      { path: "/coin/:id", element: <DetailsCoin /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
