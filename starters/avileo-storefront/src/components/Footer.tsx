import { Instagram, Facebook, Mail, MessageCircle } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { siteConfig } from '../lib/site-config';

export default function Footer() {
  const { whatsapp, contactEmail, social } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        {/* Marca */}
        <div>
          <p className="text-lg font-semibold text-ink">{siteConfig.name}</p>
          <p className="mt-2 max-w-xs text-sm text-ink-soft">{siteConfig.tagline}</p>
        </div>

        {/* Navegación */}
        <nav className="flex flex-col gap-2 text-sm">
          <span className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            Navegación
          </span>
          <Link to="/" className="text-ink-soft transition-colors hover:text-brand">
            Inicio
          </Link>
          <Link to="/catalogo" className="text-ink-soft transition-colors hover:text-brand">
            Catálogo
          </Link>
        </nav>

        {/* Contacto */}
        <div className="flex flex-col gap-2 text-sm">
          <span className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            Contacto
          </span>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-brand"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-brand"
            >
              <Mail className="h-4 w-4" /> {contactEmail}
            </a>
          )}
          {social?.instagram && (
            <a
              href={social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-brand"
            >
              <Instagram className="h-4 w-4" /> Instagram
            </a>
          )}
          {social?.facebook && (
            <a
              href={social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-brand"
            >
              <Facebook className="h-4 w-4" /> Facebook
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-line py-4 text-center">
        <p className="text-xs text-ink-faint">
          © {year} {siteConfig.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
