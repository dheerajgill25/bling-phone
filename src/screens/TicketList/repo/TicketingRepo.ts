import { appDispatch } from "../../../store/app";
import { ICategory, setCategories } from "../../../store/ticket";
import { defaultUrl } from "../../../util/fetch";

export class BlingTicketService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = defaultUrl;
  }

  public async getTicketStatus(userId: string): Promise<ICategory[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/categories?clientId=${userId}`,
        { method: "GET" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data: ICategory[] = await response.json();
      appDispatch(setCategories(data));
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Something went wrong");
    }
  }
  public async getArchiveTickets(
    userId: string,
    page: string,
    pageSize: string
  ): Promise<ICategory[]> {
    try {
      const formData: FormData = new FormData();
      formData.append("clientId", userId);
      formData.append("page", page);
      formData.append("pageSize", pageSize);
      const response = await fetch(`${this.baseUrl}/api/blingTickets/archive`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data: ICategory[] = await response.json();
      appDispatch(setCategories(data));
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Something went wrong");
    }
  }
}
