import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import {
  INSTAGRAM_URL,
  TIKTOK_URL,
  WHATSAPP_CONTACT_URL,
} from '../lib/whatsapp';
import { CandyBlushWordmark } from './CandyIcon';
import { SafeImage } from './SafeImage';

export function Footer() {
  return (
    <footer className="border-t border-[#e9a9ca] bg-white text-[#210917]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <CandyBlushWordmark className="h-14 shrink-0" />
            <div>
              <p className="max-w-md text-xs leading-relaxed text-[#4f3341]">
                Dalinda Guzmán — creadora de contenido venezolana especializada
                en belleza, maquillaje y skincare. Colaboraciones con marcas,
                cursos y contenido que conecta desde Barcelona, Venezuela.
              </p>
              <ul aria-label="Redes sociales" className="mt-4 flex flex-wrap gap-3">
                {[
                  {
                    src: ASSETS.socialIg,
                    name: 'Instagram oficial CandyBlush',
                    href: INSTAGRAM_URL,
                  },
                  {
                    src: ASSETS.socialTiktok,
                    name: 'TikTok CandyBlush',
                    href: TIKTOK_URL,
                  },
                  {
                    src: ASSETS.socialWhatsapp,
                    name: 'WhatsApp CandyBlush / Romas Beauty',
                    href: WHATSAPP_CONTACT_URL,
                  },
                ].map((item) => (
                  <li key={item.name}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.name}
                      className="grid h-11 w-11 place-items-center rounded-full border border-[#b75587] transition-all duration-300 ease-out hover:bg-[#fcedef]"
                    >
                      <SafeImage
                        src={item.src}
                        alt={item.name}
                        className="h-5 w-5 object-contain"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <p className="text-sm font-semibold text-[#210917]">Explora</p>
          <ul className="mt-2 space-y-1 text-xs text-[#4f3341]">
            <li>
              <Link
                to="/"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Inicio
              </Link>
            </li>
            <li>
              <Link
                to="/tienda"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Tienda Romas Beauty
              </Link>
            </li>
            <li>
              <Link
                to="/cursos"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Academia / Cursos
              </Link>
            </li>
            <li>
              <Link
                to="/casos-de-exito"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Casos de éxito B2B
              </Link>
            </li>
            <li>
              <Link
                to="/guias"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Blog &amp; Guías
              </Link>
            </li>
            <li>
              <Link
                to="/admin"
                className="inline-flex min-h-[36px] items-center hover:text-[#940451] hover:underline"
              >
                Panel Admin
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="text-sm font-semibold text-[#210917]">Contacto</p>
          <ul className="mt-2 space-y-1.5 text-xs text-[#4f3341]">
            <li>
              <a
                href="mailto:hello@candyblush.com.es"
                className="inline-flex min-h-[36px] items-center break-all underline hover:text-[#940451]"
              >
                hello@candyblush.com.es
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center underline hover:text-[#940451]"
              >
                Escríbeme por WhatsApp
              </a>
            </li>
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center underline hover:text-[#940451]"
              >
                Instagram @candyblushlife
              </a>
            </li>
            <li>Romas Beauty · Barcelona, Anzoátegui, Venezuela</li>
            <li className="text-[#592940]">Envíos nacionales MRW / Zoom</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#e9a9ca]/60 px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-[#4f3341] sm:px-6 lg:px-8">
          <span>
            © {new Date().getFullYear()} Candy Blush · Dalinda Guzmán. Todos los
            derechos reservados.
          </span>
          <span>Barcelona, Venezuela · Maquillaje y belleza para el mundo.</span>
        </div>
      </div>
    </footer>
  );
}
