import { Link, useLocation } from "react-router-dom";
import { loginPath } from "../lib/authRedirect.js";
export function Footer() {
  let { pathname: t, search: n } = useLocation();
  let x = t + n,
    S = loginPath(x);
  return (
    <footer className="w-full border-t border-slate-800/80 py-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex flex-col items-center sm:items-start gap-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-bold tracking-tight text-white">
              Edit<span className="text-[#6cc255]">Genlx</span>
            </span>
            <span className="text-slate-400">|</span>
            <p className="text-xs text-slate-400">
              {"© "}
              {new Date().getFullYear()}
              {" All rights reserved."}
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Sports & event photography based in West Bend, WI, serving clients within 50 miles
          </p>
          <p className="text-xs text-slate-500">
            <Link
              to="/sports-photographer/west-bend-wi"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
            >
              West Bend
            </Link>
            {" · "}
            <Link
              to="/sports-photographer/milwaukee-wi"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
            >
              Milwaukee
            </Link>
            {" · "}
            <Link
              to="/sports-photographer/waukesha-wi"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
            >
              Waukesha
            </Link>
            {" · "}
            <Link
              to="/sports-photographer/washington-county-wi"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
            >
              Washington County
            </Link>
          </p>
          <div className="flex items-center gap-3 mt-1">
            <Link
              to="/terms"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 text-xs text-slate-400 hover:text-[#6cc255] transition-colors"
            >
              Terms
            </Link>
            <Link
              to="/privacy"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 text-xs text-slate-400 hover:text-[#6cc255] transition-colors"
            >
              Privacy
            </Link>
            <Link
              to="/refund-policy"
              className="tap-area inline-block py-1.5 pointer-fine:py-0 text-xs text-slate-400 hover:text-[#6cc255] transition-colors"
            >
              Refunds
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:gap-y-2 text-sm sm:text-xs text-slate-400 font-medium">
          <Link
            to="/about"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            About
          </Link>
          <Link
            to="/galleries"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Gallery
          </Link>
          <Link
            to="/booking"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Booking
          </Link>
          <Link
            to="/sports"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Sports
          </Link>
          <Link
            to="/services"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Services
          </Link>
          <Link
            to="/service-area"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Service Area
          </Link>
          <Link
            to="/faq"
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            FAQ
          </Link>
          <Link
            to={S}
            className="tap-area inline-block py-1.5 pointer-fine:py-0 hover:text-[#6cc255] transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
