import { describe, it, expect } from "vitest";
import {
  emptyJourney,
  demoJourney,
  validateOnboardingStep,
  profileSchema,
  completion,
  nextMove,
  weeklyTasks,
} from "@/lib/career-data";
describe("Student onboarding rules", () => {
  it("starts real students without Arjun demo data", () => {
    const j = emptyJourney();
    expect(j.profile.name).toBe("");
    expect(j.profile.interests).toEqual([]);
    expect(j.profile.onboarded).toBe(false);
    expect(j.milestones).toEqual([]);
  });
  it("keeps a labelled-ready Arjun Class 10 sample separate", () => {
    const p = demoJourney().profile;
    expect(p.name).toBe("Arjun");
    expect(p.education).toBe("Class 10");
    expect(p.interests).toEqual(["Technology", "Mathematics", "Problem solving"]);
  });
  it("requires academic information and degree/year when applicable", () => {
    const p = demoJourney().profile;
    expect(validateOnboardingStep({ ...p, name: "" }, 0)).not.toBeNull();
    expect(
      validateOnboardingStep({ ...p, education: "Undergraduate", course: "", year: "" }, 0),
    ).not.toBeNull();
    expect(
      validateOnboardingStep({ ...p, education: "Undergraduate", course: "BTech", year: "1" }, 0),
    ).toBeNull();
  });
  it("requires interests and strengths", () => {
    const p = demoJourney().profile;
    expect(validateOnboardingStep({ ...p, interests: [] }, 1)).not.toBeNull();
    expect(validateOnboardingStep({ ...p, strengths: [] }, 2)).not.toBeNull();
    expect(validateOnboardingStep(p, 1)).toBeNull();
  });
  it("requires short and long term goals and preferred domains", () => {
    const p = demoJourney().profile;
    expect(validateOnboardingStep({ ...p, longGoal: "" }, 3)).not.toBeNull();
    expect(validateOnboardingStep({ ...p, domains: "" }, 3)).not.toBeNull();
    expect(validateOnboardingStep(p, 3)).toBeNull();
  });
  it("accepts the five education levels from the brief", () => {
    for (const education of ["Class 10", "Intermediate", "Class 12", "Undergraduate", "Graduate"])
      expect(
        validateOnboardingStep(
          { ...demoJourney().profile, education, course: "Degree", year: "1" },
          0,
        ),
      ).toBeNull();
  });
  it("does not require certifications or prior projects", () => {
    expect(
      validateOnboardingStep(
        { ...demoJourney().profile, skills: "None yet", projects: "0", certifications: "" },
        4,
      ),
    ).toBeNull();
  });
  it("updates completion and selects the next unfinished milestone", () => {
    const j = demoJourney();
    expect(completion(j.milestones)).toBe(38);
    expect(nextMove(j)).toBe("Statistics and data analysis");
    expect(weeklyTasks("Python").filter((t) => t.category === "Learning")).toHaveLength(3);
  });
});
