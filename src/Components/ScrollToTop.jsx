import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const topbar = document.querySelector(".topbar");
    const content = document.querySelector(".main-scrollable-content");
    const offset = 5;

    if (content) {
      content.scrollTo({ top: offset, behavior: "auto" });
    } else {
      window.scrollTo({ top: offset, behavior: "auto" });
    }
  }, [pathname]);

  return null;
};

export default ScrollToTop;