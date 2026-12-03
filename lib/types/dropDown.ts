export interface IDropDownSubItem {
  title: string;
  displayTitle?: string;
  href?: string;
}

export interface IDropDown {
  title: string;
  displayTitle?: string;
  url?: string;
  href?: string;
  subtitles: Array<string | IDropDownSubItem>;
}
