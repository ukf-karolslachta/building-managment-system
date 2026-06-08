describe('Nickname editor', () => {
  const nicknameRow = (name: string) =>
    cy.contains('[data-cy="nickname-name-cell"]', name).parents('datatable-body-row');

  const expectSeededNicknames = () => {
    cy.get('[data-cy="current-nickname-count"]').should('contain.text', '2');
    cy.contains('[data-cy="nickname-name-cell"]', 'atrium').should('be.visible');
    cy.contains('[data-cy="nickname-name-cell"]', 'apex').should('be.visible');
  };

  const addNickname = (name: string, info: string) => {
    cy.get('[data-cy="add-nickname"]').click();
    cy.get('mat-dialog-container').should('contain.text', 'Add nickname');
    cy.get('[data-cy="create-building-name"]').type('30 St Mary Axe{esc}');
    cy.get('[data-cy="create-nickname-name"]').type(name);
    cy.get('[data-cy="create-nickname-info"]').type(info);
    cy.get('[data-cy="dialog-save"]').should('not.be.disabled').click();
  };

  const updateNickname = (currentName: string, nextName: string, nextInfo: string) => {
    nicknameRow(currentName).within(() => {
      cy.get('[data-cy="edit-nickname"]').click();
    });
    cy.get('mat-dialog-container').should('contain.text', 'Edit nickname');
    cy.get('[data-cy="edit-nickname-name"]').clear().type(nextName);
    cy.get('[data-cy="edit-nickname-info"]').clear().type(nextInfo);
    cy.get('[data-cy="dialog-save"]').should('not.be.disabled').click();
  };

  const deleteNickname = (name: string) => {
    nicknameRow(name).within(() => {
      cy.get('[data-cy="delete-nickname"]').click();
    });
    cy.get('mat-dialog-container').should('contain.text', 'Delete nickname?');
    cy.get('[data-cy="confirm-delete"]').click();
  };

  beforeEach(() => {
    cy.visit('/interface');
  });

  it('adds a nickname', () => {
    expectSeededNicknames();
    addNickname('anchor', 'Created from Cypress e2e.');

    cy.contains('[data-cy="nickname-name-cell"]', 'anchor').should('be.visible');
    cy.contains('[data-cy="nickname-info-cell"]', 'Created from Cypress e2e.').should(
      'be.visible',
    );
    cy.get('[data-cy="current-nickname-count"]').should('contain.text', '3');
    cy.get('[data-cy="save-nicknames"]').should('not.be.disabled').click();
  });

  it('updates a nickname', () => {
    expectSeededNicknames();
    updateNickname('apex', 'axis', 'Updated from Cypress e2e.');

    cy.contains('[data-cy="nickname-name-cell"]', 'axis').should('be.visible');
    cy.contains('[data-cy="nickname-name-cell"]', 'apex').should('not.exist');
    cy.contains('[data-cy="nickname-info-cell"]', 'Updated from Cypress e2e.').should(
      'be.visible',
    );
    cy.get('[data-cy="current-nickname-count"]').should('contain.text', '2');
    cy.get('[data-cy="save-nicknames"]').should('not.be.disabled').click();
  });

  it('deletes a nickname', () => {
    expectSeededNicknames();
    deleteNickname('apex');

    cy.contains('[data-cy="nickname-name-cell"]', 'apex').should('not.exist');
    cy.contains('[data-cy="nickname-name-cell"]', 'atrium').should('be.visible');
    cy.get('[data-cy="current-nickname-count"]').should('contain.text', '1');
    cy.get('[data-cy="save-nicknames"]').should('not.be.disabled').click();
  });
});
