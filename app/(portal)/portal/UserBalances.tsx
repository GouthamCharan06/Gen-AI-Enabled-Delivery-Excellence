import Container from "@/components/Common/Container";
import LeaveCard from "./LeaveCard";
import { Balances } from "@prisma/client";

type Props = {
  balances: Balances;
};

const UserBalances = ({ balances }: Props) => {
  return (
    <Container>
      <section className="grid grid-cols-1 gap-4 my-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <LeaveCard
          year={balances?.year}
          leaveType={"WFH/PTO"}
          credit={balances?.WFH_Total as number}
          used={balances?.WFH_Used as number}
          balance={balances?.WFH_Available as number}
        />
        <LeaveCard
          year={balances?.year}
          leaveType={"Leave"}
          credit={balances?.Leave_Total as number}
          used={balances?.Leave_Used as number}
          balance={balances?.Leave_Available as number}
        />
      </section>
    </Container>
  );
};

export default UserBalances;
