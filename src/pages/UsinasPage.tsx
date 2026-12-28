import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMetadados, useUsinas } from '../api/hooks'
import type { Ordenar } from '../api/types'
import { Carregando, ErroApi } from '../components/Estado'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '../components/ui/tooltip'
import { nomeDoTipo } from '../lib/cores'
import { formatarData, formatarPotencia } from '../lib/formato'
import { useDebounce } from '../lib/useDebounce'

interface Filtros {
  q: string
  tipo: string
  fase: string
  ordenar: Ordenar
  direcao: 'asc' | 'desc'
  page: number
}

const INICIAL: Filtros = { q: '', tipo: '', fase: '', ordenar: 'nome', direcao: 'asc', page: 1 }

export default function UsinasPage() {
  const [filtros, setFiltros] = useState<Filtros>(INICIAL)
  const busca = useDebounce(filtros.q)

  const metadados = useMetadados()
  const usinas = useUsinas({
    q: busca.trim().length >= 2 ? busca.trim() : undefined,
    tipo: filtros.tipo || undefined,
    fase: filtros.fase || undefined,
    ordenar: filtros.ordenar,
    direcao: filtros.direcao,
    page: filtros.page,
  })

  // Qualquer mudança de filtro volta para a primeira página.
  const alterar = (parcial: Partial<Filtros>) => setFiltros((atual) => ({ ...atual, ...parcial, page: 1 }))

  const ordenarPor = (coluna: Ordenar) =>
    alterar({
      ordenar: coluna,
      direcao: filtros.ordenar === coluna && filtros.direcao === 'asc' ? 'desc' : 'asc',
    })

  const seta = (coluna: Ordenar) => (filtros.ordenar === coluna ? (filtros.direcao === 'asc' ? ' ▲' : ' ▼') : '')

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Usinas</h1>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="busca-usinas">Buscar pelo nome</Label>
          <Input
            id="busca-usinas"
            value={filtros.q}
            onChange={(e) => alterar({ q: e.target.value })}
            placeholder="ex.: mangue seco"
          />
        </div>

        <div className="flex flex-col gap-1">
          <Label htmlFor="tipo-usinas">Tipo</Label>
          <Select
            value={filtros.tipo}
            onValueChange={(value) => alterar({ tipo: value ?? '' })}
          >
            <SelectTrigger id="tipo-usinas">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              {metadados.data?.data.tipos_geracao.map((t) => (
                <SelectItem key={t} value={t}>
                  {t} — {nomeDoTipo(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Label htmlFor="fase-usinas">Fase</Label>
          <Select
            value={filtros.fase}
            onValueChange={(value) => alterar({ fase: value ?? '' })}
          >
            <SelectTrigger id="fase-usinas">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas</SelectItem>
              {metadados.data?.data.fases.map((f) => (
                <SelectItem key={f} value={f}>
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {usinas.isError && <ErroApi erro={usinas.error} />}
      {usinas.isPending && <Carregando />}

      {usinas.data && (
        <>
          <Table className="rounded-lg border bg-card">
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => ordenarPor('nome')}
                  >
                    Nome{seta('nome')}
                  </Button>
                </TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fase</TableHead>
                <TableHead>Município</TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => ordenarPor('potencia_fiscalizada')}
                  >
                    Potência fiscalizada{seta('potencia_fiscalizada')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => ordenarPor('entrada')}
                  >
                    Em operação desde{seta('entrada')}
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usinas.data.data.map((u) => (
                <TableRow key={u.ceg}>
                  <TableCell>
                    <Link to={`/usinas/${encodeURIComponent(u.ceg)}`}>{u.nome}</Link>
                    {(u.avisos?.length ?? 0) > 0 && (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Badge variant="secondary" className="ml-2 bg-aviso-fundo text-aviso-texto">
                              ⚠ dados
                            </Badge>
                          }
                        />
                        <TooltipContent>Há avisos de qualidade dos dados</TooltipContent>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>{u.tipo_geracao}</TableCell>
                  <TableCell>{u.fase ?? '—'}</TableCell>
                  <TableCell>{u.municipios?.[0]?.nome ?? u.municipios_raw ?? '—'}</TableCell>
                  <TableCell className="text-right">{formatarPotencia(u.potencia_fiscalizada_kw)}</TableCell>
                  <TableCell>{formatarData(u.data_entrada_operacao)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination className="mt-4 justify-between">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  text="Anterior"
                  aria-disabled={usinas.data.meta.current_page <= 1}
                  className={
                    usinas.data.meta.current_page <= 1 ? 'pointer-events-none opacity-50' : undefined
                  }
                  onClick={(event) => {
                    event.preventDefault()
                    if (usinas.data.meta.current_page > 1) {
                      setFiltros((f) => ({ ...f, page: f.page - 1 }))
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
            <span className="text-sm text-muted-foreground">
              Página {usinas.data.meta.current_page} de {usinas.data.meta.last_page} · {usinas.data.meta.total} usinas
            </span>
            <PaginationContent>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  text="Próxima"
                  aria-disabled={usinas.data.meta.current_page >= usinas.data.meta.last_page}
                  className={
                    usinas.data.meta.current_page >= usinas.data.meta.last_page
                      ? 'pointer-events-none opacity-50'
                      : undefined
                  }
                  onClick={(event) => {
                    event.preventDefault()
                    if (usinas.data.meta.current_page < usinas.data.meta.last_page) {
                      setFiltros((f) => ({ ...f, page: f.page + 1 }))
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </section>
  )
}
