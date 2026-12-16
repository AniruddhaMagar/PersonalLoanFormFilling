import { type FC } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { clientConfig } from "@/shared/config";

interface ContactActionsProps {
  className?: string;
}

export const ContactActions: FC<ContactActionsProps> = ({ className }) => {
  const whatsappUrl = clientConfig.whatsappNumber
    ? `https://wa.me/${clientConfig.whatsappNumber}?text=${encodeURIComponent(clientConfig.whatsappMessage)}`
    : "#";

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row gap-3 sm:justify-center",
        className
      )}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-lg bg-brand-primary hover:bg-brand-primaryHover px-5 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        Chat on WhatsApp
      </a>
    </div>
  );
};
