import { DATA, QS as Q0, SETUP, ALLOF } from "./qs-all.mjs"; export { DATA, SETUP, ALLOF };
const W = /أقصى خصم|فاتورة المية|Who booked|شكراً|رصيد إنستاباي|مكافأة|للموردين كلهم|في المخزن كام|مجموع المرتبات|المحاسبة معاها|مجموع اللي اتدفع/; const L = Q0.filter(x => W.test(x[0])); export default 0; export { L as QS };
