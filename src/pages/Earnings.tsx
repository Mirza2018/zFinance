import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const earningsData = [
  { serial: "001", userName: "Tanvir Ahmed", planName: "Deluxe", package: "12 Month", amount: "$64.99", date: "05 Feb 2019/ 08.30 AM", method: "Credit Card", transactionId: "TNZ101010XRT" },
  { serial: "001", userName: "Tanvir Ahmed", planName: "Premium", package: "1 Month", amount: "$4.99", date: "05 Feb 2019/ 08.30 AM", method: "Credit Card", transactionId: "TNZ101010XRT" },
  { serial: "001", userName: "Tanvir Ahmed", planName: "Deluxe", package: "12 Month", amount: "$64.99", date: "05 Feb 2019/ 08.30 AM", method: "Credit Card", transactionId: "TNZ101010XRT" },
  { serial: "001", userName: "Tanvir Ahmed", planName: "Deluxe", package: "12 Month", amount: "$64.99", date: "05 Feb 2019/ 08.30 AM", method: "Credit Card", transactionId: "TNZ101010XRT" },
];

const Earnings = () => (
  <div>
    <h1 className="text-2xl font-bold text-foreground mb-6">Earnings</h1>
    <div className="bg-card rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Serial</TableHead>
            <TableHead>User Name</TableHead>
            <TableHead>Plan Name</TableHead>
            <TableHead>Premium Package</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Translation ID</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {earningsData.map((row, i) => (
            <TableRow key={i}>
              <TableCell>{row.serial}</TableCell>
              <TableCell className="font-semibold">{row.userName}</TableCell>
              <TableCell>{row.planName}</TableCell>
              <TableCell>{row.package}</TableCell>
              <TableCell>{row.amount}</TableCell>
              <TableCell>{row.date}</TableCell>
              <TableCell>{row.method}</TableCell>
              <TableCell>{row.transactionId}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </div>
);

export default Earnings;
