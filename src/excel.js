export const excelInputs=['xlsx','xls','xlsm','xlsb','xlt','xltx','xltm','xml','ods'];
export async function readExcel(file){
  const module=await import('xlsx');const XLSX=module.default??module;let workbook;
  try{workbook=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:'array',cellDates:true,cellFormula:false,bookVBA:false,bookDeps:false,sheetRows:200001});}
  catch(error){if(/password|encrypt/i.test(error.message))throw new Error('This Excel workbook is encrypted or password protected. Open it in Excel, save an unprotected copy, then drop that copy.');throw new Error('Could not read this Excel workbook. Open it in Excel and save a fresh .xlsx copy, then try again.');}
  if(!workbook.SheetNames.length)throw new Error('This workbook has no readable worksheets.');
  const used=new Set();let total=0;
  return workbook.SheetNames.map((original,index)=>{const sheet=workbook.Sheets[original];if(!sheet)return{name:'Sheet '+(index+1),rows:[]};const range=XLSX.utils.decode_range(sheet['!fullref']||sheet['!ref']||'A1:A1');const cells=(range.e.r-range.s.r+1)*(range.e.c-range.s.c+1);total+=cells;if(range.e.r>=200000||range.e.c>=1000||total>2000000)throw new Error('This workbook is too large to convert safely. Use up to 200,000 rows, 1,000 columns and 2 million cells across all worksheets.');
    const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:true,defval:'',blankrows:true}).map(row=>row.map(value=>value instanceof Date?(Number.isNaN(value.getTime())?'':value.toISOString()):value));
    const base=(original.replace(/[\\/*?:\[\]]/g,'_').replace(/^'+|'+$/g,'').slice(0,31)||'Sheet '+(index+1));let name=base,n=2;while(used.has(name.toLowerCase())){const suffix=' ('+n+++')';name=base.slice(0,31-suffix.length)+suffix;}used.add(name.toLowerCase());return{name,rows};
  });
}
