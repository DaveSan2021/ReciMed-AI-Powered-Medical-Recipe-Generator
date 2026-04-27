import logo from "/logo.png";
import React from "react";
import css from "./Layout.module.css";

interface LayoutProps {
  children?: React.ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <>
      <div className={css.logoContainer}>
        <img src={logo} className={css.logo} alt="Logo" />
        <span className={css.logoText}>Reci-Med</span>
      </div>
      <div
        style={{
          maxWidth: 780,
          margin: '0 auto 2em auto',
          padding: '1.5em 2em',
          background: '#f0fdf4',
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(34,197,94,0.08)',
          border: '1px solid #dcfce7',
          textAlign: 'center',
          color: '#166534',
          fontSize: '1.05em',
          fontFamily: 'Inter, Arial, sans-serif',
          lineHeight: 1.7,
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '1.25em', color: '#22c55e', letterSpacing: '0.5px' }}>
          Your Personalized Recipe Generator
        </span>
        <br />
        <span>
          Upload your ingredients and active medications, select dietary restrictions, and let our AI generate safe, delicious recipes tailored just for you. Enjoy healthy cooking with confidence—Reci-Med helps you avoid food-drug interactions and eat well every day.
        </span>
      </div>
      {children}
    </>
  );
}

export default Layout;
