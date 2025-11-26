import { OnboardingWidget } from "@/components/OnboardingWidget";

const Onboarding = () => {
  return (
    <div className="container max-w-5xl mx-auto py-8">
      <OnboardingWidget hasChannelConnected={false} />
    </div>
  );
};

export default Onboarding;
