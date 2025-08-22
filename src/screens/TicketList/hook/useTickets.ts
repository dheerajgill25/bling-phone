import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { defaultUrl } from "../../../util/fetch";
import { appDispatch, State } from "../../../store/app";
import { setIsUpdate } from "../../../store/ticket";
import axiosInstance from "../../../api/axiosInstance"; // adjust path

export type UseBlingTicketsParams = {
  page: number;
  pageSize: number;
  isArchive?: boolean;
  sortBy?: string;
  ascending?: boolean;
  dueDateStart?: Date;
  dueDateEnd?: Date;
  assigneeId?: string;
  ticketStatuses?: string;
  priority?: string;
  ticketCategoryIds?: string;
  title?: string;
  id?: string;
};

const useTickets = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [tickets, setTickets] = useState<any[]>([]);
  const [totalLength, setTotalLength] = useState<number>(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const isUpdate = useSelector((state: State) => state.ticketSlice.isUpdate);
  const userData = useSelector((state: State) => state.appUser.userData);
  const user = useSelector((state: State) => state.user);

  const buildQueryString = (params: UseBlingTicketsParams) => {
    const {
      isArchive,
      sortBy,
      ascending,
      dueDateStart,
      dueDateEnd,
      assigneeId,
      ticketStatuses,
      priority,
      page,
      pageSize,
      ticketCategoryIds,
      id,
      title,
    } = params;

    let queryParams: any = {};

    if (isArchive !== undefined) {
      queryParams.isArchive = isArchive;
    }
    if (sortBy) {
      queryParams.sortBy = sortBy;
    } else {
      queryParams.sortBy = "dueDate";
    }

    if (ascending !== undefined) {
      queryParams.ascending = ascending;
    } else {
      queryParams.ascending = false;
    }

    if (assigneeId) {
      queryParams.assigneeId = assigneeId;
    }

    if (page !== undefined) {
      queryParams.page = page;
    }

    if (id !== undefined) {
      queryParams.id = id;
    }

    if (title !== undefined) {
      queryParams.title = title;
    }

    if (pageSize) {
      queryParams.pageSize = pageSize;
    }

    if (ticketStatuses) {
      queryParams.ticketStatuses = ticketStatuses;
    }

    if (ticketCategoryIds) {
      queryParams.ticketCategoryIds = ticketCategoryIds;
    }

    if (priority) {
      queryParams.priority = priority;
    }

    if (dueDateStart) {
      queryParams.dueDateStart = dueDateStart;
    }

    if (dueDateEnd) {
      queryParams.dueDateEnd = dueDateEnd;
    }

    const queryString = new URLSearchParams(queryParams).toString();
    return queryString;
  };

  const fetchBlingTickets = useCallback(
    async (params: UseBlingTicketsParams) => {
      try {
        if (!userData) return;

        const statusToCheck = userData.client?.status || user.status;
        if (statusToCheck !== "fulfilled") return;
        console.log("data", userData.client);

        const queryString = buildQueryString(params);
        const url = `/api/blingTickets/filter?${queryString}&clientIds=${userData.client.id}`;
        const response = await axiosInstance.get(url);
        const data = response.data;
        console.log("data", data);
        setTotalPages(data?.totalPages - 1);
        setTotalLength(data?.totalElements);

        setTickets((prevTickets) => {
          const combinedTickets =
            params.page === 0
              ? data.content
              : [...prevTickets, ...data.content];

          const uniqueTickets = Array.from(
            new Map(
              combinedTickets.map((ticket: { id: any }) => [ticket.id, ticket])
            ).values()
          );

          return uniqueTickets;
        });
      } catch (err: any) {
        console.error("Error:", err.response);
        setError(err.response?.data?.message || err.message || "Unknown error");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [
      userData.client.id,
      setTotalPages,
      setTotalLength,
      setTickets,
      setLoadingMore,
      setLoading,
    ]
  );

  useEffect(() => {
    if (isUpdate) {
      setLoading(true);
      setTickets([]);
      fetchBlingTickets({ page: 0, pageSize: 10 });
      appDispatch(setIsUpdate(false));
    }
  }, [isUpdate, fetchBlingTickets]);

  return {
    loading,
    error,
    fetchBlingTickets,
    totalPages,
    loadingMore,
    tickets,
    setLoadingMore,
    setTickets,
    totalLength,
  };
};

export default useTickets;
