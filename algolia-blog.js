// eslint-disable-next-line no-undef
const search = instantsearch( {
  indexName: 'Blog',
  // eslint-disable-next-line no-undef
  searchClient: algoliasearch( '2YUX27Z44X', '50b285a8b1830ab9df4661433c2dff09' ),
} );

// Map of attribute keys to human labels
const attributeLabels = {
  blog_category: 'Category',
  blog_by_topic: 'Topic'
};

search.addWidgets( [
  // Set hits per page globally
  // eslint-disable-next-line no-undef
  instantsearch.widgets.configure( { hitsPerPage: 9 } ),

  // Search box
  // eslint-disable-next-line no-undef
  instantsearch.widgets.searchBox( { container: '#algolia-searchbox', placeholder: 'Search...' } ),

  // Topic filter
  // eslint-disable-next-line no-undef
  instantsearch.widgets.refinementList( {
    container: '#algolia-topic-refinement',
    attribute: 'blog_by_topic',
    operator: 'or',
    searchable: false
  } ),

  // Category filter
  // eslint-disable-next-line no-undef
  instantsearch.widgets.refinementList( {
    container: '#algolia-category-refinement',
    attribute: 'blog_category',
    operator: 'or',
    searchable: false
  } ),

  // Show current filter selections
  // eslint-disable-next-line no-undef
  instantsearch.widgets.currentRefinements( {
    container: '#algolia-current-filters',
    transformItems( items ) {
      return items.map( item => ( {
        ...item,
        label: attributeLabels[item.attribute] || item.label.replace( /_/g, ' ' )
      } ) );
    },
    templates: {
      item: ( { label, refinements } ) => `
        <div class="ais-CurrentRefinements-item">
          <span class="ais-CurrentRefinements-label">${label}:</span>
          ${refinements
    .map(
      refinement => `
        <span class="ais-CurrentRefinements-refinement">
          ${refinement.label}
          <button class="ais-CurrentRefinements-delete" title="Remove ${refinement.label}">✕</button>
        </span>
      `
    )
    .join( '' )}
        </div>
      `
    }
  } ),

  // Custom widget: Show current search query as a removable pill
  {
    render( { helper, state } ) {
      const container = document.querySelector( '#algolia-current-search' );
      if ( !container ) return;

      const query = state.query.trim();
      if ( !query ) {
        container.innerHTML = '';
        return;
      }

      container.innerHTML = `
        <div class="ais-CurrentRefinements-item">
          <span class="ais-CurrentRefinements-label">Search:</span>
          <span class="ais-CurrentRefinements-refinement">
            ${query}
            <button class="ais-CurrentRefinements-delete" title="Clear search">✕</button>
          </span>
        </div>
      `;

      container.querySelector( 'button' ).onclick = () => {
        helper.setQuery( '' ).search();
      };
    },
  },

  // Clear all filters and search
  // eslint-disable-next-line no-undef
  instantsearch.widgets.clearRefinements( {
    container: '#algolia-clear-filters',
    templates: { resetLabel: 'Clear All' },
    includedAttributes: [] // This will clear all filters and the search box
  } ),

  {
    render( { state } ) {
      const clearButtonContainer = document.querySelector( '#algolia-clear-filters' );
      if ( !clearButtonContainer ) return;
  
      // Check if there are refinements or a search query
      // eslint-disable-next-line max-len
      const hasRefinements = state.disjunctiveFacetsRefinements && Object.keys( state.disjunctiveFacetsRefinements ).length > 0;
      const hasRefinements2 = state.facetsRefinements && Object.keys( state.facetsRefinements ).length > 0;
      const hasQuery = state.query && state.query.trim() !== '';
  
      if ( hasRefinements || hasRefinements2 || hasQuery ) {
        clearButtonContainer.style.display = 'block'; // show clear button
      } else {
        clearButtonContainer.style.display = 'none'; // hide clear button
      }
    }
  },
  
  // Hits
  // eslint-disable-next-line no-undef
  instantsearch.widgets.hits( {
    container: '#algolia-hits',
    templates: {
      item: hit => {
        const date = new Date( hit.date );
        const formattedDate = date.toLocaleDateString( 'en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        } );
      
        return `
            <article class="e-sgp">
            <a href="${hit.permalink}" class="e-sgp-link">
                <img src="${hit.image}" alt="${hit.image_alt_text || ''}" class="e-sgp-img" />
                <div class="e-sgp-content">
                <p class="e-sgp-primary-topic">${hit.primary_blog_by_topic?.name || ''}</p>
                <p class="e-sgp-date">${formattedDate}</p>
                <h2 class="e-sgp-title">${hit.title}</h2>
                <p class="e-sgp-author">${hit.author}</p>
                </div>
            </a>
            </article>
        `;
      }
    }
  } ),

  // Pagination
  // eslint-disable-next-line no-undef
  instantsearch.widgets.pagination( { container: '#algolia-pagination' } ),
] );

search.start();