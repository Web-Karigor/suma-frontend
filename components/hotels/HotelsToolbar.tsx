"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchIcon } from "@/components/icons";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price Low To High" },
  { value: "price-desc", label: "Price High To Low" },
  { value: "oldest", label: "Oldest" },
] as const;

export function HotelsToolbar({
  summary,
  sort,
  onSort,
  search,
  onSearchChange,
}: {
  summary: string;
  sort: string;
  onSort: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const selectedLabel =
    sortOptions.find((option) => option.value === sort)?.label ?? "Newest";

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <h2 className="text-lg font-semibold text-black">
        Hotels <span className="font-medium text-neutral-500">({summary})</span>
      </h2>
      <label className="relative order-3 w-full min-w-0 flex-1 tablet:order-none tablet:w-auto tablet:basis-[220px] desktop:basis-[280px]">
        <span className="sr-only">Search hotels</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search hotels"
          className="h-11 w-full rounded-full border border-gray-200 bg-white py-2 pr-4 pl-10 text-sm text-[#0A0C0C] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </label>
      <div className="ml-auto flex items-center gap-2 text-sm text-[#0A0C0C]">
        <span>Sort by:</span>
        <Select value={sort} onValueChange={(value) => value && onSort(value)}>
          <SelectTrigger className="h-9 min-w-[180px] rounded-md border-gray-200 bg-white px-3 font-normal !normal-case text-[#0A0C0C] shadow-none">
            <SelectValue>{selectedLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent
            align="start"
            alignItemWithTrigger={false}
            className="min-w-[200px] rounded-md border border-gray-200 bg-white p-1 shadow-md ring-0"
          >
            {sortOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="rounded-sm py-1.5 pr-3 pl-2.5 font-normal !normal-case text-[#0A0C0C] focus:bg-teal-50 focus:text-primary data-highlighted:bg-teal-50 data-highlighted:text-primary data-[selected]:font-normal [&_svg]:hidden"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
