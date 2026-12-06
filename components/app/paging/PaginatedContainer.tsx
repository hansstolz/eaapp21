import React from "react";
import PageOf from "./PageOf";
import PageButtons from "./PageButtons";

type Props = {
  paginated: TPaginated;
  actions: TPaginatedActions;
};

export default function PaginatedContainer({
  paginated,
  actions,
}: Props) {
  return (
    <>
      <div className=" flex p-2 justify-between  ">
        <PageOf {...paginated} />
        <PageButtons actions={actions} paginated={paginated} />
      </div>
    </>
  );
}
