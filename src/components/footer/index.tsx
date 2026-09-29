import Link from "next/link";
import BeianIcon from "@/assets/beian-icon.png";
import Image from "next/image";

const SOCIAL_LINKS = [
  {
    href: "https://github.com/MythosMa",
    label: "GITHUB",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
        <path
          fill="currentColor"
          d="M511.6 76.3C264.3 76.2 64 276.4 64 523.5C64 718.9 189.3 885 363.8 946c23.5 5.9 19.9-10.8 19.9-22.2v-77.5c-135.7 15.9-141.2-73.9-150.3-88.9C215 726 171.5 718 184.5 703c30.9-15.9 62.4 4 98.9 57.9c26.4 39.1 77.9 32.5 104 26c5.7-23.5 17.9-44.5 34.7-60.8c-140.6-25.2-199.2-111-199.2-213c0-49.5 16.3-95 48.3-131.7c-20.4-60.5 1.9-112.3 4.9-120c58.1-5.2 118.5 41.6 123.2 45.3c33-8.9 70.7-13.6 112.9-13.6c42.4 0 80.2 4.9 113.5 13.9c11.3-8.6 67.3-48.8 121.3-43.9c2.9 7.7 24.7 58.3 5.5 118c32.4 36.8 48.9 82.7 48.9 132.3c0 102.2-59 188.1-200 212.9a127.5 127.5 0 0 1 38.1 91v112.5c.8 9 0 17.9 15 17.9c177.1-59.7 304.6-227 304.6-424.1c0-247.2-200.4-447.3-447.5-447.3z"
        />
      </svg>
    ),
    iconClass: "w-5 h-5",
  },
  {
    href: "https://www.cnblogs.com/mythosma-web/",
    label: "CNBLOG-FRONTEND",
    icon: (
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        x="0px"
        y="0px"
        viewBox="0 0 256 256"
      >
        <path
          fill="currentColor"
          d="M128,10C62.8,10,10,62.8,10,128c0,65.2,52.8,118,118,118c65.2,0,118-52.8,118-118C246,62.8,193.2,10,128,10z M62.7,202.7c-14.5,0-26.4-11.8-26.4-26.4c0-14.5,11.8-26.4,26.4-26.4c14.6,0,26.4,11.8,26.4,26.4C89.1,190.9,77.3,202.7,62.7,202.7z M159.6,182c-0.1,1.3-0.3,2.6-0.5,3.9c-1.7,7-7.8,12.2-15.3,12.2c-8.8,0-15.9-7.9-15.9-16.6c0-1.3,0.2-2.6,0.5-3.9c-0.4-30.2-24-54.8-53.8-56.9l-1.5-0.2c-0.1,0-0.1,0-0.2,0c-1.3,0-2.5-0.2-3.7-0.5c-6.4-2-11.1-7.9-11.1-15c0-8.7,7-15.7,15.6-15.7c0.1,0,0.1,0,0.2,0h0c47.4,0.5,85.7,39.1,85.7,86.6c0,1.8-0.1,3.5-0.2,5.3C159.6,181.5,159.6,181.8,159.6,182z M218.2,167.4c-2.5,10.4-5.9,24-17.1,24c-13.1,0-11.1-15.2-11.1-28.3c0-2,0.3-3.9,0.8-5.8c-0.6-45.2-39.1-89.4-83.7-92.5l-8.3-1.3C89.1,61.8,73,62.7,73,52.1c0-13,11.6-18.9,24.4-18.9c0.1,0,0.2,0,0.3,0c0,0,0,0,0,0c70.9,0.7,121.3,48.1,121.3,119.2c0,2.6-0.1,5.3-0.3,7.9c0,0.4,0.1,0.8,0.1,1.3C218.7,163.5,218.5,165.5,218.2,167.4z"
        />
      </svg>
    ),
    iconClass: "w-4 h-4",
  },
  {
    href: "https://www.cnblogs.com/mythosma/",
    label: "CNBLOG-GAME",
    icon: (
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        x="0px"
        y="0px"
        viewBox="0 0 256 256"
      >
        <path
          fill="currentColor"
          d="M128,10C62.8,10,10,62.8,10,128c0,65.2,52.8,118,118,118c65.2,0,118-52.8,118-118C246,62.8,193.2,10,128,10z M62.7,202.7c-14.5,0-26.4-11.8-26.4-26.4c0-14.5,11.8-26.4,26.4-26.4c14.6,0,26.4,11.8,26.4,26.4C89.1,190.9,77.3,202.7,62.7,202.7z M159.6,182c-0.1,1.3-0.3,2.6-0.5,3.9c-1.7,7-7.8,12.2-15.3,12.2c-8.8,0-15.9-7.9-15.9-16.6c0-1.3,0.2-2.6,0.5-3.9c-0.4-30.2-24-54.8-53.8-56.9l-1.5-0.2c-0.1,0-0.1,0-0.2,0c-1.3,0-2.5-0.2-3.7-0.5c-6.4-2-11.1-7.9-11.1-15c0-8.7,7-15.7,15.6-15.7c0.1,0,0.1,0,0.2,0h0c47.4,0.5,85.7,39.1,85.7,86.6c0,1.8-0.1,3.5-0.2,5.3C159.6,181.5,159.6,181.8,159.6,182z M218.2,167.4c-2.5,10.4-5.9,24-17.1,24c-13.1,0-11.1-15.2-11.1-28.3c0-2,0.3-3.9,0.8-5.8c-0.6-45.2-39.1-89.4-83.7-92.5l-8.3-1.3C89.1,61.8,73,62.7,73,52.1c0-13,11.6-18.9,24.4-18.9c0.1,0,0.2,0,0.3,0c0,0,0,0,0,0c70.9,0.7,121.3,48.1,121.3,119.2c0,2.6-0.1,5.3-0.3,7.9c0,0.4,0.1,0.8,0.1,1.3C218.7,163.5,218.5,165.5,218.2,167.4z"
        />
      </svg>
    ),
    iconClass: "w-4 h-4",
  },
];

const Footer = () => {
  return (
    <footer className="mt-10 border-t border-hairline/60 md:mt-16">
      <div className="section-shell flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between md:py-14">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-8">
          {SOCIAL_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              target="_blank"
              className="group flex w-fit items-center text-ink-faint transition-all duration-300 hover:-translate-y-0.5 hover:text-accent"
            >
              <span className={link.iconClass}>{link.icon}</span>
              <span className="ml-2 font-mono text-[12px] tracking-wider">
                {link.label}
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3 text-[12px] text-ink-faint md:flex-row md:items-center md:gap-8">
          <Link
            className="transition-colors hover:text-ink-dim"
            href="https://beian.miit.gov.cn"
            target="_blank"
          >
            备案号：湘ICP备2024058715号-1
          </Link>
          <div className="flex items-center transition-colors hover:text-ink-dim">
            <Image
              src={BeianIcon}
              alt="beian-icon"
              width={13}
              height={14}
              style={{ width: 13, height: 14 }}
            />
            <Link
              className="ml-2"
              href="https://beian.mps.gov.cn/#/query/webSearch?code=43011202001076"
              rel="noreferrer"
              target="_blank"
            >
              湘公网安备43011202001076
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
