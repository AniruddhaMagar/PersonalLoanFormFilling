import { ExternalRedirect } from "@/components/ExternalRedirect";
import { clientConfig } from "@/shared/config";

export const Terms = () => {
  return (
    <ExternalRedirect
      to={clientConfig.termsUrl}
      label="Terms & Conditions"
    />
  );
};
