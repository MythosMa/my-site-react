import Image from "next/image";
import BeianIcon from "@/assets/beian-icon.png";

const LINKS = [
  { code: "EXT-01", label: "GitHub", href: "https://github.com/MythosMa" },
  {
    code: "EXT-02",
    label: "博客园 · 前端",
    href: "https://www.cnblogs.com/mythosma-web/",
  },
  {
    code: "EXT-03",
    label: "博客园 · 游戏",
    href: "https://www.cnblogs.com/mythosma/",
  },
];

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-hairline md:mt-24">
      <div className="section-shell">
        <div className="flex flex-col border-b border-hairline-soft md:flex-row">
          {LINKS.map((link) => (
            <a
              key={link.code}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="group border-b border-hairline-soft py-4 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] last:border-b-0 hover:bg-surface-2 md:flex-1 md:border-r md:border-b-0 md:px-6 md:first:pl-0 md:last:border-r-0"
            >
              <span className="block font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                {link.code}
              </span>
              <span className="mt-1.5 block text-[13px] text-ink-dim transition-colors duration-300 group-hover:text-signal">
                {link.label}
              </span>
            </a>
          ))}
        </div>

        <div className="py-6 text-[11px] text-ink-faint">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              className="transition-colors hover:text-ink-dim"
              href="https://beian.miit.gov.cn"
              target="_blank"
              rel="noreferrer"
            >
              湘ICP备2024058715号-1
            </a>
            <span className="flex items-center gap-2">
              <Image
                src={BeianIcon}
                alt=""
                width={13}
                height={14}
                style={{ width: 13, height: 14 }}
              />
              <a
                className="transition-colors hover:text-ink-dim"
                href="https://beian.mps.gov.cn/#/query/webSearch?code=43011202001076"
                rel="noreferrer"
                target="_blank"
              >
                湘公网安备43011202001076
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
