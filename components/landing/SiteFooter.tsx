type Props = {
  brandName: string;
  phoneDisplay: string;
};

export function SiteFooter({ brandName, phoneDisplay }: Props) {
  return (
    <footer className="border-t border-[#e4d5c4] px-4 py-8 text-center text-sm text-[#6d6258]">
      <p>
        {brandName} · Velas aromáticas y recuerdos · {phoneDisplay}
      </p>
    </footer>
  );
}
