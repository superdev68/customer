import type { GetServerSideProps, NextPage } from "next";
import { getTemplatesByCategorySlugs } from "../../services/templateService";
import CategoryTemplateView, {
  CategoryTemplateViewProps,
} from "../../components/templates/CategoryTemplateView";

const CategoryPage: NextPage<CategoryTemplateViewProps> = (props) => {
  return <CategoryTemplateView {...props} />;
};

export const getServerSideProps: GetServerSideProps<
  CategoryTemplateViewProps
> = async (context) => {
  const category = String(context.params?.category || "");
  const slugs = category ? [category] : [];

  try {
    const result = await getTemplatesByCategorySlugs(slugs);
    return {
      props: {
        slugs,
        initialCategory: result.category,
        initialAncestors: result.ancestors,
        initialSubCategories: result.subCategories,
        initialTemplates: result.templates,
      },
    };
  } catch {
    return {
      props: {
        slugs,
        initialCategory: null,
        initialAncestors: [],
        initialSubCategories: [],
        initialTemplates: [],
      },
    };
  }
};

export default CategoryPage;
