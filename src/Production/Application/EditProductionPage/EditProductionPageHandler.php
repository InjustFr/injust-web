<?php

declare(strict_types=1);

namespace App\Production\Application\EditProductionPage;

use App\Production\Application\ProductionTextView;
use App\Production\Domain\ProductionPageRepository;
use App\Shared\Application\Transaction;

final readonly class EditProductionPageHandler
{
    public function __construct(
        private ProductionPageRepository $pages,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditProductionPage $command): ProductionTextView
    {
        $page = $this->pages->current();
        $page->edit($command->intro, $command->process, $command->faq);
        $this->pages->save($page);
        $this->transaction->commit();

        return ProductionTextView::of($page);
    }
}
