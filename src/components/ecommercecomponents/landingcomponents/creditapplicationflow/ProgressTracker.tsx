interface ProgressTrackerProps {
  currentStep: number;
  title: string;
  completion: number;
}

export default function ProgressTracker({
  currentStep,
  title,
  completion,
}: ProgressTrackerProps) {
  return (
    <div className="w-full">
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg">
              1
            </div>
            <span className="text-xs font-bold text-primary">
              Informacion personal
            </span>
          </div>
          <div className="flex-1 h-1 bg-primary mx-4 rounded-full"></div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg">
              2
            </div>
            <span className="text-xs font-bold text-primary">Domicilio</span>
          </div>
          <div className="flex-1 h-1 bg-primary mx-4 rounded-full"></div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg">
              3
            </div>
            <span className="text-xs font-bold text-primary">
              Informacion Laboral
            </span>
          </div>
          <div className="flex-1 h-1 bg-primary mx-4 rounded-full"></div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg">
              4
            </div>
            <span className="text-xs font-bold text-primary">
              Referencias
            </span>
          </div>
        </div>
        <div className="px-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-bold text-primary">
              Step {currentStep}: {title}
            </span>
            <span className="text-sm font-bold text-primary">
              {completion}% Completado
            </span>
          </div>
          <div className="w-full bg-primary/10 h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${completion}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
