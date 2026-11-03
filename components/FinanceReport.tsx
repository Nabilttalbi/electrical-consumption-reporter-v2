import React from 'react';
import { Reading, Tag } from '../types';
import ReportTable from './ReportTable';
import { generateFromTemplate } from '../services/excelService';

interface FinanceReportProps {
  readings: Reading[];
  tags: Tag[];
  operatorName?: string;
}

const cellMap: Record<string, string> = {
  DATE: 'G4',
  OPERATOR: 'H4',
  // Refinery
  'MCC REF': 'F6',
  'EHT-1': 'F7',
  'EHT-2': 'F8',
  'GEA Panel Refinery': 'F9',
  'Compressor K121': 'F10',
  'PLC (Instumentation)': 'F11',
  'PRP 2': 'F12',
  'PDB 2': 'F13',
  // Hydrogination
  'MCC HYD': 'F15',
  'EHT-HYD': 'F16',
  // Shortenning & Margarin
  'MAR-MCC 05 PANEL': 'F18',
  'Compressor K112': 'F19',
  // Tank Farm
  'MCC-TF': 'F21',
  'EHT-3': 'F22',
  'EHT-4': 'F23',
  'EHT-5': 'F24',
  // ETP
  'MCC-ETP': 'F26',
  // Packing
  'Pattyn': 'F28',
  // Utilities boiler (Zone 4)
  'Chaudière': 'F30',
  'PDB 3': 'F31',
  // Warehouse
  'PDB 4': 'F33',
  'PRP 1': 'F34',
  // Administration
  'PDB 5': 'F37',
  'MUPSDB 01': 'F38',
  'MLDB': 'F43',
  'PDB 1': 'F44',
  // Laboratory
  'LRP 01': 'F46',
  // Fire Water
  'Fire Water Pumps': 'F48',
  // AGBT
  'AGBT 1': 'F50',
  'AGBT 2': 'F51',
  // MT Room
  'LYDEC Global': 'F52',
};

const FinanceReport: React.FC<FinanceReportProps> = ({
  readings,
  tags,
  operatorName = '',
}) => {
  const handleDownloadSheet = async () => {
    const buildReplacements = () => {
      const replacements: Record<string, string | number> = {};
      const dateStr = new Date().toISOString().split('T')[0];
      replacements[cellMap.DATE] = dateStr;
      replacements[cellMap.OPERATOR] = operatorName;

      const todaysReadings = readings.filter(
        r => new Date(r.timestamp).toISOString().split('T')[0] === dateStr
      );

      const tagIdToName = new Map(tags.map(t => [t.id, t.name]));
      const mapByTagName = new Map(
        todaysReadings.map(r => [tagIdToName.get(r.tagId) ?? r.tagId, r.kwh ?? 0])
      );

      Object.entries(cellMap).forEach(([key, cell]) => {
        if (key === 'DATE' || key === 'OPERATOR') return;
        const val = mapByTagName.get(key);
        replacements[cell] = val !== undefined ? val : '';
      });

      return replacements;
    };

    try {
      const replacements = buildReplacements();
      await generateFromTemplate(
        '/Electrical Consumption V2.xlsx',
        replacements,
        `electrical_report_${new Date().toISOString().slice(0, 10)}.xlsx`
      );
    } catch (err) {
      console.error('Failed to generate excel from template', err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex flex-wrap justify-between items-center mb-4 border-b pb-2">
        <h2 className="text-xl font-bold text-brand-dark">Daily Readings Log</h2>
        <div className="flex items-center space-x-2 mt-2 sm:mt-0">
          <button
            onClick={handleDownloadSheet}
            className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary transition-colors"
          >
            Download Sheet
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <ReportTable readings={readings} tags={tags} />
      </div>
    </div>
  );
};

export default FinanceReport;