"use client";

import { GlobeAltIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "@/app/i18n/client";

import { languages } from "@/app/i18n/config";
import { Dropdown, MenuProps } from "antd";
import { usePathname, useRouter } from "next/navigation";

import styles from "./index.module.scss";

export default function LanguageSwitcher({ lng }: { lng: string }) {
  const { t } = useTranslation(lng, "language");
  const pathname = usePathname();
  const router = useRouter();

  const onSelectChange = (lang: string) => {
    if (!languages.includes(lang)) return;
    const pathArray = pathname.split("/");
    if (pathArray.length >= 2 && languages.includes(pathArray[1])) {
      pathArray[1] = lang;
      router.push(pathArray.join("/") || "/");
    }
  };

  const menuItems: MenuProps["items"] = languages
    .filter((item) => item !== lng)
    .map((item) => {
      return {
        key: item,
        label: (
          <span className="flex items-center justify-center">{t(item)}</span>
        ),
      };
    });

  return (
    <Dropdown
      classNames={{
        root: styles["custom-dropdown"],
        item: styles["custom-dropdown-item"],
      }}
      menu={{ items: menuItems, onClick: ({ key }) => onSelectChange(key) }}
      getPopupContainer={(node) => node.parentNode as HTMLElement}
    >
      <div className="flex items-center cursor-pointer">
        <GlobeAltIcon className="w-4 h-4" />
        <div className="ml-2">{t(lng)}</div>
      </div>
    </Dropdown>
  );
}
