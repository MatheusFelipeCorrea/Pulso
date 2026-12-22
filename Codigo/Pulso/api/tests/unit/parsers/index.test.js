jest.mock('../../../src/parsers/pdfParser', () => ({
    parsePdf: jest.fn(),
}));

const XLSX = require('xlsx');
const { parsePdf } = require('../../../src/parsers/pdfParser');
const { parseStatementFile } = require('../../../src/parsers/index');

describe('parseStatementFile', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('aceita PDF com saldo e sem transações', async () => {
        parsePdf.mockResolvedValue({
            linhas: [],
            saldoExtrato: '120.50',
            parser: 'pdf-beneficio',
        });

        const result = await parseStatementFile({
            buffer: Buffer.from('pdf'),
            filename: 'vt.pdf',
        });

        expect(result.linhas).toEqual([]);
        expect(result.saldoExtrato).toBe('120.50');
    });

    it('rejeita arquivo sem transações nem saldo', async () => {
        parsePdf.mockResolvedValue({ linhas: [], parser: 'pdf-beneficio' });

        await expect(
            parseStatementFile({
                buffer: Buffer.from('pdf'),
                filename: 'vazio.pdf',
            })
        ).rejects.toMatchObject({ statusCode: 422 });
    });

    it('parseia arquivo OFX via parseStatementFile (RF-155)', async () => {
        const ofx = `
<OFX>
  <STMTTRN>
    <TRNTYPE>DEBIT
    <DTPOSTED>20260512
    <TRNAMT>-45.90
    <MEMO>Padaria Pao Quente
  </STMTTRN>
</OFX>`;
        const result = await parseStatementFile({
            buffer: Buffer.from(ofx, 'utf8'),
            filename: 'conta.ofx',
        });

        expect(result.parser).toBe('ofx');
        expect(result.linhas).toHaveLength(1);
        expect(result.linhas[0]).toMatchObject({
            valor: '45.90',
            descricao: 'Padaria Pao Quente',
            tipo: 'DESPESA',
        });
    });

    it('solicita mapeamento em CSV com cabeçalhos desconhecidos e parseia quando mapeado (RF-156 / RF-160)', async () => {
        const csvBuffer = Buffer.from(
            'DiaLanc;QuantiaR$;DetalheMov\n15/05/2026;-120,00;Farmacia Popular\n',
            'utf8'
        );

        const unmapped = await parseStatementFile({
            buffer: csvBuffer,
            filename: 'extrato.csv',
        });

        expect(unmapped.precisaMapeamento).toBe(true);
        expect(unmapped.colunasDisponiveis).toEqual(['DiaLanc', 'QuantiaR$', 'DetalheMov']);

        const mapped = await parseStatementFile({
            buffer: csvBuffer,
            filename: 'extrato.csv',
            mapeamento: {
                data: 'DiaLanc',
                valor: 'QuantiaR$',
                descricao: 'DetalheMov',
            },
        });

        expect(mapped.precisaMapeamento).toBe(false);
        expect(mapped.linhas).toHaveLength(1);
        expect(mapped.linhas[0]).toMatchObject({
            valor: '120.00',
            descricao: 'Farmacia Popular',
            tipo: 'DESPESA',
        });
    });

    it('parseia planilha XLSX via parseStatementFile (RF-156)', async () => {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([
            ['Data', 'Valor', 'Descrição'],
            ['20/05/2026', '2500,00', 'Salário mensal'],
            ['21/05/2026', '-89,90', 'Mercado Bairro'],
        ]);
        XLSX.utils.book_append_sheet(wb, ws, 'Extrato');
        const xlsxBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        const result = await parseStatementFile({
            buffer: xlsxBuffer,
            filename: 'extrato.xlsx',
        });

        expect(result.parser).toBe('xlsx');
        expect(result.linhas).toHaveLength(2);
        expect(result.linhas[0]).toMatchObject({
            valor: '2500.00',
            tipo: 'RECEITA',
        });
        expect(result.linhas[1]).toMatchObject({
            valor: '89.90',
            tipo: 'DESPESA',
        });
    });
});
