import { useState } from "react";
import CreditStepFour from "./creditapplicationflow/CreditStepFour";
import CreditStepOne from "./creditapplicationflow/CreditStepOne";
import CreditStepThree from "./creditapplicationflow/CreditStepThree";
import CreditStepTwo from "./creditapplicationflow/CreditStepTwo";

export default function CreditApplicationFlow() {
  const [currentStep, setCurrentStep ] = useState(1); // current step

  console.log("Current Step:", currentStep); // Debugging log to check the current step

  return (
    <main className="w-full px-5 md:px-10 lg:px-16 py-8">
      
      {currentStep === 1 && (
        <CreditStepOne currentStep={setCurrentStep} />
      )}

      {currentStep === 2 && (
        <CreditStepTwo currentStep={setCurrentStep} />
      )}

      {currentStep === 3 && (
        <CreditStepThree currentStep={setCurrentStep} />
       )}

      {currentStep === 4 && (
        <CreditStepFour currentStep={setCurrentStep} />
      )}
    </main>
  );
}
