import { describe, expect, it } from "vitest";
import { languages, messages } from "./messages";
import { describeProject, projects, type Project } from "./projects";

describe.each(languages)("the projects in %s", (language) => {
  it.each(projects)("name $id in full", (project) => {
    const { name, system } = describeProject(project, messages[language]);
    expect(`${name}, ${system}`).not.toMatch(/[{}]/);
  });

  it.each(projects)("describe every photo of $id", ({ id, photos }) => {
    expect(messages[language].projects[id].photos).toHaveLength(photos.length);
  });
});

it("describes a project by its size, city and month", () => {
  const project: Project = {
    id: "china-bay",
    capacityKw: 5,
    completed: "2024-12",
    photos: ["front.webp"],
  };
  expect(describeProject(project, messages.en)).toEqual({
    name: "5 kW in China Bay",
    system: "5 kW rooftop solar panel installation",
    city: "China Bay",
    completed: "December 2024",
    photos: [{ file: "front.webp", alt: "House with solar panels along its red tiled roof" }],
  });
});
