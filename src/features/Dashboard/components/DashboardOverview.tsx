// import React from "react";
import {
  HiMiniPlus,
} from "react-icons/hi2";
import { Button } from "@heroui/button";
import DashboardTable from "./DashboardTable";

const DashboardOverview = () => {

    


 
  return (
    <div>

       <div className="grid grid-cols-2 items-center mb-5 ">

        <h1 className="text-2xl mt-2  font-bold ">Dashboard Overview</h1>
       
      </div>

      <div className="flex justify-between mb-5 ">
      


        <div className="flex justify-center items-center gap-4 mr-2 ">
       
           <div className="justify-self-end flex items-center gap-4 "> 
            <Button className="bg-gray-800 text-zinc-50" >
              <HiMiniPlus className="size-5" />
                  Add Post
            </Button>
            
        </div>
        </div>
      </div>

      
      <DashboardTable 

          // handleSort={handleSort}
          // refetch={refetch} 
          // loading={loading} 
          // page={page}
          // limit={limit}  
          // error={error}
          // posts={posts}  

      />

     




      
    </div>
  );
};

export default DashboardOverview;
