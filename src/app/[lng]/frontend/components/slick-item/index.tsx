const SlickItem = ({
  component,
  content: { title, descriptionList },
}: {
  component: React.ReactNode;
  content: {
    title: string;
    descriptionList?: string[];
  };
}) => {
  return (
    <div className="flex h-full w-full flex-col p-4 md:p-5">
      <div className="flex h-1/2 w-full items-center justify-center">
        {component}
      </div>

      <div aria-hidden className="border-t border-hairline-soft" />

      <div className="flex h-1/2 items-center justify-center">
        <div className="flex flex-col">
          <div className="font-display text-[17px] font-bold text-ink">
            {title}
          </div>
          {descriptionList && descriptionList.length > 0 ? (
            <ul className="mt-3 flex flex-col gap-1.5">
              {descriptionList.map((item, index) => (
                <li
                  key={`slick-item-desd-${index}`}
                  className="relative pl-4 text-[13px] leading-6 text-ink-dim"
                >
                  <span
                    aria-hidden
                    className="absolute top-[7px] left-0 h-[4px] w-[4px] bg-ink-faint"
                  />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default SlickItem;
