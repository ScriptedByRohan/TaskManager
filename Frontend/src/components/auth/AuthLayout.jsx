import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import illustration from "../../assets/auth-illustration1.png";
import "../../styles/auth.css";

export default function AuthLayout({ title, description, children, footer}) {
  return (
    <main className="auth-page">
   <section className="auth-form-panel">
        <Link to="/login" className="auth-brand">
          <span className="auth-brand-mark">✓</span>
          <span>TaskManager</span>
        </Link>

        <motion.div
          className="auth-content"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="auth-intro">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>

          {children}

          {footer && (
            <div className="footer">{footer}</div>
          )}
        </motion.div>

        
      </section>

      <aside className="auth-art-panel">
        <img
          src="https://i.pinimg.com/1200x/85/6c/c5/856cc5715b588c9e6d22c8cadd68d5ce.jpg"
          //   src={illustration}
          alt="Illustration of a person reading a book with a cat"
        />
      </aside>
    </main>
  );
}
