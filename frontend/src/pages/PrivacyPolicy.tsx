import { ExternalRedirect } from "@/components/ExternalRedirect";
import { clientConfig } from "@/shared/config";

export const PrivacyPolicy = () => {
  return (
    <ExternalRedirect
      to={clientConfig.privacyPolicyUrl}
      label="Privacy Policy"
    />
  );
};
