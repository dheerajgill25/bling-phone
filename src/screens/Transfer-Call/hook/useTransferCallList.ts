import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { defaultUrl, fetch } from '../../../util/fetch';
import { appDispatch, State } from '../../../store/app';
import { ITransferlist, setTransferList } from '../../../store/transfer';

const useTransferCallList = () => {
      const dispatch = useDispatch();
      const userData = useSelector((state: State) => state.user)
      const fetchTransferList = async () => {
            try {
                  if (userData && userData.status === "fulfilled") {
                        const response = await fetch(`${defaultUrl}/platform/callforward?clientId=${userData?.userId}&mainClient=${userData?.userId}`, {
                              method: "GET",
                        });
                        const transferList: ITransferlist[] = await response.json()
                        if (transferList && transferList.length > 0) {
                              appDispatch(setTransferList(transferList))
                        } else {
                              appDispatch(setTransferList([]))
                        }
                  }

            } catch (error) {
                  console.error('Error getting transfer list', error);
            }
      };
      useEffect(() => {
            fetchTransferList();
      }, [dispatch, fetchTransferList]);
};

export default useTransferCallList;
