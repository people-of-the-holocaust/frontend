import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import People from "../src/pages/People";

const HEADER = "Index,First Name,Last Name,Place,Organization";

const CSV = [
  HEADER,
  "1,Anna,Example,Vienna,Archive",
  "2,David,Sample,Berlin,Museum",
  "3,Zoe,Test,Prague,Library",
].join("\n");

function mockCSV(csv = CSV) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(csv)),
  );
}

function renderPeople() {
  return render(
    <MemoryRouter initialEntries={["/people"]}>
      <People />
    </MemoryRouter>,
  );
}

function searchInput() {
  return screen.getByRole("searchbox", {
    name: "Search by name, location, or keyword",
  });
}

function personLinks() {
  return screen.queryAllByRole("link", { name: /View record/ });
}

async function waitForPeople(count = 3) {
  await screen.findByText(
    `Showing ${count} ${count === 1 ? "person" : "people"}`,
  );
}

describe("People", () => {
  beforeEach(() => {
    mockCSV();
  });

  it("shows a loading state while the request is pending", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );

    renderPeople();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading people",
    );
    expect(personLinks()).toHaveLength(0);
  });

  it("renders records loaded from CSV with profile links", async () => {
    renderPeople();

    await waitForPeople();

    expect(personLinks()).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: /Anna Example.*View record/ }),
    ).toHaveAttribute("href", "/people/1");
    expect(screen.getByText("Vienna")).toBeInTheDocument();
    expect(screen.getByText("Archive")).toBeInTheDocument();
  });

  it.each([
    ["name", "ANNA"],
    ["location", "vienna"],
    ["organization", "archive"],
  ])("searches by %s", async (_field, query) => {
    const user = userEvent.setup();
    renderPeople();
    await waitForPeople();

    await user.type(searchInput(), query);

    expect(personLinks()).toHaveLength(1);
    expect(personLinks()[0]).toHaveTextContent("Anna Example");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Showing 1 person",
    );
  });

  it("ignores surrounding whitespace in searches", async () => {
    const user = userEvent.setup();
    renderPeople();
    await waitForPeople();

    await user.type(searchInput(), "  anna  ");

    expect(personLinks()).toHaveLength(1);
    expect(personLinks()[0]).toHaveTextContent("Anna Example");
  });

  it("sorts names ascending by default and supports descending order", async () => {
    const user = userEvent.setup();
    renderPeople();
    await waitForPeople();

    expect(personLinks()[0]).toHaveTextContent("Anna Example");
    expect(personLinks()[2]).toHaveTextContent("Zoe Test");

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Sort people by name" }),
      "desc",
    );

    expect(personLinks()[0]).toHaveTextContent("Zoe Test");
    expect(personLinks()[2]).toHaveTextContent("Anna Example");
  });

  it("shows an empty search state and clears the search", async () => {
    const user = userEvent.setup();
    renderPeople();
    await waitForPeople();

    await user.type(searchInput(), "no-matching-person");

    expect(
      screen.getByRole("heading", { name: "No people found" }),
    ).toBeInTheDocument();
    expect(personLinks()).toHaveLength(0);

    await user.click(
      screen.getByRole("button", { name: "Clear search" }),
    );

    expect(searchInput()).toHaveValue("");
    expect(personLinks()).toHaveLength(3);
  });

  it("handles an empty CSV dataset", async () => {
    mockCSV(`${HEADER}\n`);
    renderPeople();

    await waitForPeople(0);

    expect(
      screen.getByRole("heading", { name: "No people found" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "People results pages" }),
    ).not.toBeInTheDocument();
  });

  it("paginates records and resets the page when searching", async () => {
    const rows = Array.from({ length: 13 }, (_, index) => {
      const number = String(index + 1).padStart(2, "0");
      return `${index + 1},Person${number},Example,Vienna,Archive`;
    });

    mockCSV([HEADER, ...rows].join("\n"));

    const user = userEvent.setup();
    renderPeople();
    await waitForPeople(13);

    expect(personLinks()).toHaveLength(12);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Previous/ }),
    ).toBeDisabled();

    await user.click(screen.getByRole("button", { name: /Next/ }));

    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(personLinks()).toHaveLength(1);
    expect(personLinks()[0]).toHaveTextContent("Person13 Example");
    expect(
      screen.getByRole("button", { name: /Next/ }),
    ).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: /Previous/ }),
    );

    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Next/ }));
    await user.type(searchInput(), "Person01");

    expect(personLinks()).toHaveLength(1);
    expect(personLinks()[0]).toHaveTextContent("Person01 Example");
    expect(
      screen.queryByRole("navigation", { name: "People results pages" }),
    ).not.toBeInTheDocument();
  });

  it("shows an error when fetching fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error")),
    );

    renderPeople();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The people records could not be loaded",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Records unavailable",
    );
    expect(personLinks()).toHaveLength(0);
  });
});
